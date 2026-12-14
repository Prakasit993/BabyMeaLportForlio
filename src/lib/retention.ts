// Server-only module: uses SUPABASE_SERVICE_ROLE_KEY. Import from route handlers only.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Data retention policy
 * - Contact inquiries (PII) + their attachments: 12 months
 * - Admin audit logs: 6 months
 *
 * Executed daily by Vercel Cron -> GET /api/cron/retention
 */
export const RETENTION_POLICY = {
    inquiryMonths: 12,
    auditLogMonths: 6,
} as const

const STORAGE_BUCKET = 'portfolio'
const INQUIRY_PREFIX = 'inquiries/'
const PUBLIC_OBJECT_PREFIX = `/storage/v1/object/public/${STORAGE_BUCKET}/`

// Keep each run bounded so it finishes well inside a serverless timeout.
// Anything left over is picked up by the next daily run.
const BATCH_SIZE = 100
const MAX_BATCHES = 50

// The file is uploaded a moment before its inquiry row is inserted. The orphan sweep
// uses an extra day of margin so it can never remove a file whose row is still kept.
const ORPHAN_GRACE_MS = 24 * 60 * 60 * 1000

export interface RetentionReport {
    dryRun: boolean
    startedAt: string
    finishedAt: string
    cutoffs: { inquiries: string; auditLogs: string }
    inquiries: { deleted: number; attachmentsRemoved: number }
    orphanAttachments: { removed: number }
    auditLogs: { deleted: number }
    hasMore: boolean
    errors: string[]
}

function monthsAgo(months: number, from = new Date()): Date {
    const d = new Date(from)
    d.setUTCMonth(d.getUTCMonth() - months)
    return d
}

/**
 * Converts a public Supabase Storage URL of an inquiry attachment into its
 * object path inside the `portfolio` bucket. Returns null for anything that is
 * not an inquiry attachment, so portfolio media can never be removed by mistake.
 */
export function getInquiryAttachmentPath(attachmentUrl: string | null | undefined): string | null {
    if (!attachmentUrl) return null
    try {
        const { hostname, pathname } = new URL(attachmentUrl)
        // Only this project's Supabase host: a URL from another project must never
        // be translated into a path inside our bucket.
        const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        if (!projectUrl || hostname !== new URL(projectUrl).hostname) return null
        if (!pathname.startsWith(PUBLIC_OBJECT_PREFIX)) return null
        const objectPath = decodeURIComponent(pathname.slice(PUBLIC_OBJECT_PREFIX.length))
        if (!objectPath.startsWith(INQUIRY_PREFIX) || objectPath.includes('..')) return null
        return objectPath
    } catch {
        return null
    }
}

/** Service-role client. Retention must never silently fall back to the anon key. */
export function createRetentionClient(): SupabaseClient {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !serviceRoleKey) {
        throw new Error('Retention requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
    }
    return createClient(url, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
    })
}

async function removeObjects(
    supabase: SupabaseClient,
    paths: string[],
    errors: string[]
): Promise<number> {
    let removed = 0
    for (let i = 0; i < paths.length; i += BATCH_SIZE) {
        const chunk = paths.slice(i, i + BATCH_SIZE)
        const { data, error } = await supabase.storage.from(STORAGE_BUCKET).remove(chunk)
        if (error) {
            errors.push(`storage.remove: ${error.message}`)
            continue
        }
        removed += data?.length ?? 0
    }
    return removed
}

/** Step 1: expired inquiries -> remove attachment files first, then the rows. */
async function purgeInquiries(
    supabase: SupabaseClient,
    cutoff: string,
    dryRun: boolean,
    report: RetentionReport
) {
    for (let batch = 0; batch < MAX_BATCHES; batch++) {
        // In dry-run nothing is deleted, so page forward; otherwise always read the head.
        const from = dryRun ? batch * BATCH_SIZE : 0
        const { data, error } = await supabase
            .from('portfolio_inquiries')
            .select('id, attachment_url')
            .lt('created_at', cutoff)
            .order('created_at', { ascending: true })
            .range(from, from + BATCH_SIZE - 1)

        if (error) {
            report.errors.push(`inquiries.select: ${error.message}`)
            return
        }
        if (!data || data.length === 0) return

        const paths = data
            .map((row) => getInquiryAttachmentPath(row.attachment_url as string | null))
            .filter((p): p is string => Boolean(p))

        if (dryRun) {
            report.inquiries.deleted += data.length
            report.inquiries.attachmentsRemoved += paths.length
        } else {
            report.inquiries.attachmentsRemoved += await removeObjects(supabase, paths, report.errors)

            const ids = data.map((row) => row.id as string)
            const { error: deleteError, count } = await supabase
                .from('portfolio_inquiries')
                .delete({ count: 'exact' })
                .in('id', ids)

            if (deleteError) {
                report.errors.push(`inquiries.delete: ${deleteError.message}`)
                return // avoid looping on the same rows forever
            }
            report.inquiries.deleted += count ?? ids.length
        }

        if (data.length < BATCH_SIZE) return
        if (batch === MAX_BATCHES - 1) report.hasMore = true
    }
}

/**
 * Step 2: sweep orphan files in `inquiries/` older than the cutoff
 * (e.g. uploads whose inquiry insert failed, or rows deleted before this fix).
 */
async function purgeOrphanAttachments(
    supabase: SupabaseClient,
    cutoff: string,
    dryRun: boolean,
    report: RetentionReport
) {
    const cutoffMs = new Date(cutoff).getTime() - ORPHAN_GRACE_MS
    const expired: string[] = []
    const folder = INQUIRY_PREFIX.replace(/\/$/, '')

    for (let batch = 0; batch < MAX_BATCHES; batch++) {
        const { data, error } = await supabase.storage.from(STORAGE_BUCKET).list(folder, {
            limit: BATCH_SIZE,
            offset: batch * BATCH_SIZE,
            sortBy: { column: 'created_at', order: 'asc' },
        })

        if (error) {
            report.errors.push(`storage.list: ${error.message}`)
            break
        }
        if (!data || data.length === 0) break

        let reachedFresh = false
        for (const file of data) {
            if (!file.id) continue // sub-folder placeholder
            const createdMs = file.created_at ? new Date(file.created_at).getTime() : NaN
            if (Number.isNaN(createdMs) || createdMs >= cutoffMs) {
                reachedFresh = true
                break
            }
            expired.push(`${INQUIRY_PREFIX}${file.name}`)
        }

        if (reachedFresh || data.length < BATCH_SIZE) break
        if (batch === MAX_BATCHES - 1) report.hasMore = true
    }

    report.orphanAttachments.removed = dryRun
        ? expired.length
        : await removeObjects(supabase, expired, report.errors)
}

/** Step 3: expired audit logs. */
async function purgeAuditLogs(
    supabase: SupabaseClient,
    cutoff: string,
    dryRun: boolean,
    report: RetentionReport
) {
    if (dryRun) {
        const { count, error } = await supabase
            .from('portfolio_audit_logs')
            .select('id', { count: 'exact', head: true })
            .lt('created_at', cutoff)
        if (error) report.errors.push(`audit_logs.count: ${error.message}`)
        report.auditLogs.deleted = count ?? 0
        return
    }

    const { count, error } = await supabase
        .from('portfolio_audit_logs')
        .delete({ count: 'exact' })
        .lt('created_at', cutoff)
    if (error) report.errors.push(`audit_logs.delete: ${error.message}`)
    report.auditLogs.deleted = count ?? 0
}

export async function runRetention({ dryRun = false } = {}): Promise<RetentionReport> {
    const supabase = createRetentionClient()
    const now = new Date()

    const report: RetentionReport = {
        dryRun,
        startedAt: now.toISOString(),
        finishedAt: '',
        cutoffs: {
            inquiries: monthsAgo(RETENTION_POLICY.inquiryMonths, now).toISOString(),
            auditLogs: monthsAgo(RETENTION_POLICY.auditLogMonths, now).toISOString(),
        },
        inquiries: { deleted: 0, attachmentsRemoved: 0 },
        orphanAttachments: { removed: 0 },
        auditLogs: { deleted: 0 },
        hasMore: false,
        errors: [],
    }

    await purgeInquiries(supabase, report.cutoffs.inquiries, dryRun, report)
    await purgeOrphanAttachments(supabase, report.cutoffs.inquiries, dryRun, report)
    await purgeAuditLogs(supabase, report.cutoffs.auditLogs, dryRun, report)

    report.finishedAt = new Date().toISOString()

    // Leave a trace of real runs that actually removed something.
    // Inserted after the audit purge, so this entry itself is kept for 6 months.
    const touched =
        report.inquiries.deleted + report.orphanAttachments.removed + report.auditLogs.deleted
    if (!dryRun && (touched > 0 || report.errors.length > 0)) {
        const { error } = await supabase.from('portfolio_audit_logs').insert({
            user_id: null,
            user_email: 'system@retention',
            action: 'DELETE',
            table_name: 'retention_policy',
            record_id: null,
            old_data: null,
            new_data: report,
            user_agent: 'retention-cron',
        })
        if (error) report.errors.push(`audit_logs.insert: ${error.message}`)
    }

    return report
}
