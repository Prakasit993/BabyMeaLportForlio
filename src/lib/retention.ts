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

export const INQUIRY_PRIVATE_BUCKET = 'portfolio-inquiries'
const LEGACY_PUBLIC_BUCKET = 'portfolio'
const LEGACY_INQUIRY_PREFIX = 'inquiries/'
const LEGACY_PUBLIC_OBJECT_PREFIX = `/storage/v1/object/public/${LEGACY_PUBLIC_BUCKET}/`
const PRIVATE_REF_PREFIX = `storage://${INQUIRY_PRIVATE_BUCKET}/`

// Keep each run bounded so it finishes well inside a serverless timeout.
// Anything left over is picked up by the next daily run.
const BATCH_SIZE = 100
const MAX_BATCHES = 50

// The file is uploaded a moment before its inquiry row is inserted. The orphan sweep
// uses an extra day of margin so it can never remove a file whose row is still kept.
const ORPHAN_GRACE_MS = 24 * 60 * 60 * 1000

export interface AttachmentRef {
    bucket: typeof INQUIRY_PRIVATE_BUCKET | typeof LEGACY_PUBLIC_BUCKET
    path: string
}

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

/** Builds a non-public storage reference stored in `portfolio_inquiries.attachment_url`. */
export function buildPrivateAttachmentRef(objectPath: string): string {
    const normalized = objectPath.replace(/^\/+/, '')
    return `${PRIVATE_REF_PREFIX}${normalized}`
}

/**
 * Parses an inquiry attachment reference into `{ bucket, path }`.
 * Accepts:
 *  - Private references: `storage://portfolio-inquiries/<filename>`
 *  - Legacy public URLs: `https://<this-project>.supabase.co/storage/v1/object/public/portfolio/inquiries/<filename>`
 * Returns null for anything else (portfolio media, other buckets, other projects, path traversal).
 */
export function parseInquiryAttachmentRef(
    attachmentUrl: string | null | undefined
): AttachmentRef | null {
    if (!attachmentUrl) return null

    if (attachmentUrl.startsWith(PRIVATE_REF_PREFIX)) {
        const rawPath = attachmentUrl.slice(PRIVATE_REF_PREFIX.length)
        if (
            !rawPath ||
            rawPath.startsWith('/') ||
            rawPath.includes('..') ||
            rawPath.includes('\\')
        ) {
            return null
        }
        return { bucket: INQUIRY_PRIVATE_BUCKET, path: rawPath }
    }

    try {
        const { hostname, pathname } = new URL(attachmentUrl)
        // Only this project's Supabase host: a URL from another project must never
        // be translated into a path inside our bucket.
        const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        if (!projectUrl || hostname !== new URL(projectUrl).hostname) return null
        if (!pathname.startsWith(LEGACY_PUBLIC_OBJECT_PREFIX)) return null
        const objectPath = decodeURIComponent(pathname.slice(LEGACY_PUBLIC_OBJECT_PREFIX.length))
        if (!objectPath.startsWith(LEGACY_INQUIRY_PREFIX) || objectPath.includes('..')) {
            return null
        }
        return { bucket: LEGACY_PUBLIC_BUCKET, path: objectPath }
    } catch {
        return null
    }
}

/** Backwards-compatible wrapper returning only the object path inside a legacy public bucket. */
export function getInquiryAttachmentPath(attachmentUrl: string | null | undefined): string | null {
    const ref = parseInquiryAttachmentRef(attachmentUrl)
    return ref ? ref.path : null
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
    bucket: string,
    paths: string[],
    errors: string[]
): Promise<number> {
    let removed = 0
    for (let i = 0; i < paths.length; i += BATCH_SIZE) {
        const chunk = paths.slice(i, i + BATCH_SIZE)
        const { data, error } = await supabase.storage.from(bucket).remove(chunk)
        if (error) {
            errors.push(`storage.remove(${bucket}): ${error.message}`)
            continue
        }
        removed += data?.length ?? 0
    }
    return removed
}

async function removeAttachmentRefs(
    supabase: SupabaseClient,
    refs: AttachmentRef[],
    errors: string[]
): Promise<number> {
    const byBucket = new Map<string, string[]>()
    for (const ref of refs) {
        const list = byBucket.get(ref.bucket) ?? []
        list.push(ref.path)
        byBucket.set(ref.bucket, list)
    }

    let removed = 0
    for (const [bucket, paths] of byBucket.entries()) {
        removed += await removeObjects(supabase, bucket, paths, errors)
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

        const refs = data
            .map((row) => parseInquiryAttachmentRef(row.attachment_url as string | null))
            .filter((ref): ref is AttachmentRef => Boolean(ref))

        if (dryRun) {
            report.inquiries.deleted += data.length
            report.inquiries.attachmentsRemoved += refs.length
        } else {
            report.inquiries.attachmentsRemoved += await removeAttachmentRefs(
                supabase,
                refs,
                report.errors
            )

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

async function sweepOrphanFolder(
    supabase: SupabaseClient,
    bucket: string,
    folder: string,
    cutoffMs: number,
    dryRun: boolean,
    report: RetentionReport
): Promise<number> {
    const expired: string[] = []
    const prefix = folder ? `${folder}/` : ''

    for (let batch = 0; batch < MAX_BATCHES; batch++) {
        const { data, error } = await supabase.storage.from(bucket).list(folder, {
            limit: BATCH_SIZE,
            offset: batch * BATCH_SIZE,
            sortBy: { column: 'created_at', order: 'asc' },
        })

        if (error) {
            report.errors.push(`storage.list(${bucket}/${folder}): ${error.message}`)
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
            expired.push(`${prefix}${file.name}`)
        }

        if (reachedFresh || data.length < BATCH_SIZE) break
        if (batch === MAX_BATCHES - 1) report.hasMore = true
    }

    return dryRun ? expired.length : await removeObjects(supabase, bucket, expired, report.errors)
}

/**
 * Step 2: sweep orphan inquiry attachments older than the cutoff + 24h grace
 * in both the private `portfolio-inquiries` bucket and legacy `portfolio/inquiries/`.
 */
async function purgeOrphanAttachments(
    supabase: SupabaseClient,
    cutoff: string,
    dryRun: boolean,
    report: RetentionReport
) {
    const cutoffMs = new Date(cutoff).getTime() - ORPHAN_GRACE_MS
    const privateRemoved = await sweepOrphanFolder(
        supabase,
        INQUIRY_PRIVATE_BUCKET,
        '',
        cutoffMs,
        dryRun,
        report
    )
    const legacyRemoved = await sweepOrphanFolder(
        supabase,
        LEGACY_PUBLIC_BUCKET,
        LEGACY_INQUIRY_PREFIX.replace(/\/$/, ''),
        cutoffMs,
        dryRun,
        report
    )
    report.orphanAttachments.removed = privateRemoved + legacyRemoved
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
