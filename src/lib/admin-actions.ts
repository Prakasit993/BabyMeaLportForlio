'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { getAdminSession } from '@/lib/auth-actions'
import { createServerSupabaseForApi } from '@/lib/supabase/api-server'
import type { DownloadableDocument, EmploymentType, ProjectCategory } from '@/lib/types'

export interface ActionResult<T = undefined> {
    ok: boolean
    data?: T
    error?: string
    code?: string
}

async function requireAdminSession() {
    const session = await getAdminSession()
    if (!session) {
        return null
    }
    return session
}

function formatErrorMessage(err: unknown): string {
    if (err instanceof Error) return err.message
    if (typeof err === 'object' && err !== null && 'message' in err) {
        return String((err as { message: unknown }).message)
    }
    return 'Unknown server error'
}

async function writeServerAudit({
    action,
    tableName,
    recordId,
    oldData,
    newData,
    userEmail,
}: {
    action: 'INSERT' | 'UPDATE' | 'DELETE'
    tableName: string
    recordId?: string
    oldData?: Record<string, unknown> | null
    newData?: Record<string, unknown> | null
    userEmail: string
}) {
    try {
        const supabase = await createServerSupabaseForApi()
        const reqHeaders = await headers()
        const userAgent = reqHeaders.get('user-agent') || null

        await supabase.from('portfolio_audit_logs').insert({
            user_id: null,
            user_email: userEmail,
            action,
            table_name: tableName,
            record_id: recordId || null,
            old_data: oldData || null,
            new_data: newData || null,
            user_agent: userAgent,
        })
    } catch (error) {
        console.error('Server audit log failed:', error)
    }
}

function revalidatePortfolioPaths() {
    revalidatePath('/')
    revalidatePath('/resume')
    revalidatePath('/admin')
}

async function syncDiffRows<T extends { id?: string }>(
    tableName: string,
    rows: T[],
    initialIds: string[]
): Promise<{ error?: string }> {
    const supabase = await createServerSupabaseForApi()

    const existingRows = rows.filter(
        (row): row is T & { id: string } => typeof row.id === 'string' && row.id.length > 0
    )
    if (existingRows.length > 0) {
        const { error: upsertError } = await supabase
            .from(tableName)
            .upsert(existingRows, { onConflict: 'id' })
        if (upsertError) return { error: upsertError.message }
    }

    const newRows = rows
        .filter((row) => !row.id)
        .map(({ id: _unused, ...rest }) => rest)
    if (newRows.length > 0) {
        const { error: insertError } = await supabase.from(tableName).insert(newRows)
        if (insertError) return { error: insertError.message }
    }

    const currentIds = existingRows.map((row) => row.id)
    const removedIds = initialIds.filter((id) => !currentIds.includes(id))
    if (removedIds.length > 0) {
        const { error: deleteError } = await supabase
            .from(tableName)
            .delete()
            .in('id', removedIds)
        if (deleteError) return { error: deleteError.message }
    }

    return {}
}

export interface SaveProfilePayload {
    profileId?: string
    oldData?: Record<string, unknown> | null
    profileData: {
        full_name: string
        full_name_en: string
        headline: string
        headline_en: string
        tagline: string
        tagline_en: string
        introduction: string
        introduction_en: string
        philosophy: string
        philosophy_en: string
        avatar_url: string | null
        email: string | null
        social_links: {
            github: string
            linkedin: string
            line: string
            phone: string
            age: string
            resume_url?: string
            resume_filename?: string
            documents: DownloadableDocument[]
        }
    }
}

export async function saveProfileAction(payload: SaveProfilePayload): Promise<ActionResult> {
    const session = await requireAdminSession()
    if (!session) return { ok: false, error: 'Unauthorized', code: 'unauthorized' }

    try {
        const supabase = await createServerSupabaseForApi()

        if (payload.profileId) {
            const { error } = await supabase
                .from('portfolio_profile')
                .update(payload.profileData)
                .eq('id', payload.profileId)
            if (error) return { ok: false, error: error.message }

            await writeServerAudit({
                action: 'UPDATE',
                tableName: 'portfolio_profile',
                recordId: payload.profileId,
                oldData: payload.oldData || null,
                newData: payload.profileData as unknown as Record<string, unknown>,
                userEmail: session.email,
            })
        } else {
            const { data: inserted, error } = await supabase
                .from('portfolio_profile')
                .insert([payload.profileData])
                .select('id')
                .single()
            if (error) return { ok: false, error: error.message }

            await writeServerAudit({
                action: 'INSERT',
                tableName: 'portfolio_profile',
                recordId: inserted?.id,
                newData: payload.profileData as unknown as Record<string, unknown>,
                userEmail: session.email,
            })
        }

        revalidatePortfolioPaths()
        return { ok: true }
    } catch (error) {
        return { ok: false, error: formatErrorMessage(error) }
    }
}

export interface NormalizedExperienceRow {
    id?: string
    company: string
    company_en: string | null
    role: string
    role_en: string | null
    employment_type: EmploymentType
    location: string | null
    location_en: string | null
    start_date: string
    end_date: string | null
    is_current: boolean
    summary: string | null
    summary_en: string | null
    highlights: string[]
    highlights_en: string[]
    tech_used: string[]
    sort_order: number
}

export async function saveExperiencesAction({
    items,
    initialIds,
}: {
    items: NormalizedExperienceRow[]
    initialIds: string[]
}): Promise<ActionResult> {
    const session = await requireAdminSession()
    if (!session) return { ok: false, error: 'Unauthorized', code: 'unauthorized' }

    try {
        const result = await syncDiffRows('portfolio_experiences', items, initialIds)
        if (result.error) return { ok: false, error: result.error }

        await writeServerAudit({
            action: 'UPDATE',
            tableName: 'portfolio_experiences',
            newData: { experiences: items },
            userEmail: session.email,
        })

        revalidatePortfolioPaths()
        return { ok: true }
    } catch (error) {
        return { ok: false, error: formatErrorMessage(error) }
    }
}

export interface NormalizedProjectRow {
    id?: string
    title: string
    title_en: string
    category: ProjectCategory
    subtitle: string
    subtitle_en: string
    description: string
    description_en: string
    icon: string
    image_url: string | null
    video_url: string | null
    linked_tech_items: string[]
    tags: string[]
    link_url: string | null
    sort_order: number
}

export async function saveProjectsAction({
    projects,
    initialIds,
}: {
    projects: NormalizedProjectRow[]
    initialIds: string[]
}): Promise<ActionResult> {
    const session = await requireAdminSession()
    if (!session) return { ok: false, error: 'Unauthorized', code: 'unauthorized' }

    try {
        const result = await syncDiffRows('portfolio_projects', projects, initialIds)
        if (result.error) return { ok: false, error: result.error }

        await writeServerAudit({
            action: 'UPDATE',
            tableName: 'portfolio_projects',
            newData: { projects },
            userEmail: session.email,
        })

        revalidatePortfolioPaths()
        return { ok: true }
    } catch (error) {
        return { ok: false, error: formatErrorMessage(error) }
    }
}

export interface NormalizedTechStackRow {
    id?: string
    category: string
    category_en: string
    icon: string
    items: string[]
    sort_order: number
}

export async function saveTechStackAction({
    items,
    initialIds,
}: {
    items: NormalizedTechStackRow[]
    initialIds: string[]
}): Promise<ActionResult> {
    const session = await requireAdminSession()
    if (!session) return { ok: false, error: 'Unauthorized', code: 'unauthorized' }

    try {
        const result = await syncDiffRows('portfolio_tech_stack', items, initialIds)
        if (result.error) return { ok: false, error: result.error }

        await writeServerAudit({
            action: 'UPDATE',
            tableName: 'portfolio_tech_stack',
            newData: { tech_stack: items },
            userEmail: session.email,
        })

        revalidatePortfolioPaths()
        return { ok: true }
    } catch (error) {
        return { ok: false, error: formatErrorMessage(error) }
    }
}

export interface AuditLogRow {
    id: string
    user_email: string
    action: 'INSERT' | 'UPDATE' | 'DELETE'
    table_name: string
    created_at: string
    new_data: unknown
    old_data: unknown
}

export async function getAuditLogsAction(): Promise<ActionResult<AuditLogRow[]>> {
    const session = await requireAdminSession()
    if (!session) return { ok: false, error: 'Unauthorized', code: 'unauthorized' }

    try {
        const supabase = await createServerSupabaseForApi()
        const { data, error } = await supabase
            .from('portfolio_audit_logs')
            .select('id, user_email, action, table_name, created_at, new_data, old_data')
            .order('created_at', { ascending: false })
            .limit(50)

        if (error) return { ok: false, error: error.message }
        return { ok: true, data: (data as AuditLogRow[]) || [] }
    } catch (error) {
        return { ok: false, error: formatErrorMessage(error) }
    }
}

export interface PasskeyRow {
    id: string
    credential_id: string
    device_name: string
    created_at: string
    last_used_at: string | null
}

export async function getPasskeysAction(): Promise<ActionResult<PasskeyRow[]>> {
    const session = await requireAdminSession()
    if (!session) return { ok: false, error: 'Unauthorized', code: 'unauthorized' }

    try {
        const supabase = await createServerSupabaseForApi()
        const { data, error } = await supabase
            .from('portfolio_passkeys')
            .select('id, credential_id, device_name, created_at, last_used_at')
            .order('created_at', { ascending: false })

        if (error) return { ok: false, error: error.message }
        return { ok: true, data: (data as PasskeyRow[]) || [] }
    } catch (error) {
        return { ok: false, error: formatErrorMessage(error) }
    }
}

export async function savePasskeyAction({
    credentialId,
    publicKey,
    deviceName,
}: {
    credentialId: string
    publicKey: string
    deviceName: string
}): Promise<ActionResult> {
    const session = await requireAdminSession()
    if (!session) return { ok: false, error: 'Unauthorized', code: 'unauthorized' }

    try {
        const supabase = await createServerSupabaseForApi()

        let { error } = await supabase.from('portfolio_passkeys').insert({
            user_id: null,
            user_email: session.email,
            credential_id: credentialId,
            public_key: publicKey,
            device_name: deviceName || 'Unknown Device',
        })

        // Fallback if portfolio_security_lockdown.sql (which adds user_email & nullable user_id) has not been run yet
        if (error && error.message.toLowerCase().includes('user_email')) {
            const retry = await supabase.from('portfolio_passkeys').insert({
                user_id: null,
                credential_id: credentialId,
                public_key: publicKey,
                device_name: deviceName || 'Unknown Device',
            })
            error = retry.error
        }

        if (error) {
            const lower = error.message.toLowerCase()
            if (lower.includes('null value in column "user_id"') || lower.includes('violates not-null constraint')) {
                return {
                    ok: false,
                    code: 'migration_required',
                    error: 'กรุณารัน portfolio_security_lockdown.sql ใน Supabase SQL Editor 1 ครั้ง เพื่อเปิดใช้ Passkey กับระบบ Admin',
                }
            }
            return { ok: false, error: error.message }
        }

        await writeServerAudit({
            action: 'INSERT',
            tableName: 'portfolio_passkeys',
            newData: { device_name: deviceName, credential_id: credentialId },
            userEmail: session.email,
        })

        return { ok: true }
    } catch (error) {
        return { ok: false, error: formatErrorMessage(error) }
    }
}

export async function deletePasskeyAction(id: string): Promise<ActionResult> {
    const session = await requireAdminSession()
    if (!session) return { ok: false, error: 'Unauthorized', code: 'unauthorized' }

    try {
        const supabase = await createServerSupabaseForApi()
        const { error } = await supabase.from('portfolio_passkeys').delete().eq('id', id)
        if (error) return { ok: false, error: error.message }

        await writeServerAudit({
            action: 'DELETE',
            tableName: 'portfolio_passkeys',
            recordId: id,
            userEmail: session.email,
        })

        return { ok: true }
    } catch (error) {
        return { ok: false, error: formatErrorMessage(error) }
    }
}
