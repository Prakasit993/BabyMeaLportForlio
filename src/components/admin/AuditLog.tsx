'use client'

import { Fragment, useCallback, useEffect, useState } from 'react'
import { getAuditLogsAction, type AuditLogRow } from '@/lib/admin-actions'
import { useLanguage, type Locale } from '@/lib/context/language-context'
import { ClockIcon, RefreshIcon, ShieldCheckIcon, TrashIcon } from '@/components/Icons'

interface RetentionReportData {
    dryRun: boolean
    startedAt?: string
    finishedAt: string
    cutoffs: { inquiries: string; auditLogs: string }
    inquiries: { deleted: number; attachmentsRemoved: number }
    orphanAttachments: { removed: number }
    auditLogs: { deleted: number }
    hasMore: boolean
    errors: string[]
}

interface RetentionApiResponse {
    policy?: { inquiryMonths: number; auditLogMonths: number }
    report?: RetentionReportData
    error?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseRetentionReport(data: unknown): RetentionReportData | null {
    if (!isRecord(data)) return null
    const cutoffs = data.cutoffs
    const inquiries = data.inquiries
    const orphanAttachments = data.orphanAttachments
    const auditLogs = data.auditLogs
    if (!isRecord(cutoffs) || !isRecord(inquiries) || !isRecord(orphanAttachments) || !isRecord(auditLogs)) {
        return null
    }
    return {
        dryRun: Boolean(data.dryRun),
        startedAt: typeof data.startedAt === 'string' ? data.startedAt : undefined,
        finishedAt: typeof data.finishedAt === 'string' ? data.finishedAt : '',
        cutoffs: {
            inquiries: String(cutoffs.inquiries || ''),
            auditLogs: String(cutoffs.auditLogs || ''),
        },
        inquiries: {
            deleted: Number(inquiries.deleted || 0),
            attachmentsRemoved: Number(inquiries.attachmentsRemoved || 0),
        },
        orphanAttachments: {
            removed: Number(orphanAttachments.removed || 0),
        },
        auditLogs: {
            deleted: Number(auditLogs.deleted || 0),
        },
        hasMore: Boolean(data.hasMore),
        errors: Array.isArray(data.errors) ? data.errors.map(String) : [],
    }
}

function formatDateOnly(iso: string, locale: Locale): string {
    if (!iso) return '—'
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return iso
    return d.toLocaleDateString(locale === 'th' ? 'th-TH' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    })
}

function formatDuration(startedAt?: string, finishedAt?: string, locale: Locale = 'th'): string | null {
    if (!startedAt || !finishedAt) return null
    const ms = new Date(finishedAt).getTime() - new Date(startedAt).getTime()
    if (Number.isNaN(ms) || ms < 0) return null
    if (ms < 1000) return locale === 'th' ? `${ms} มิลลิวินาที` : `${ms} ms`
    return locale === 'th' ? `${(ms / 1000).toFixed(2)} วินาที` : `${(ms / 1000).toFixed(2)} s`
}

function formatTableLabel(name: string, locale: Locale): string {
    const labels: Record<string, { th: string; en: string }> = {
        retention_policy: { th: 'นโยบายลบข้อมูลอัตโนมัติ', en: 'Data Retention' },
        portfolio_profile: { th: 'โปรไฟล์', en: 'Profile' },
        portfolio_projects: { th: 'ผลงาน / โปรเจกต์', en: 'Projects' },
        portfolio_experiences: { th: 'ประสบการณ์ทำงาน', en: 'Experience' },
        portfolio_tech_stack: { th: 'Tech Stack', en: 'Tech Stack' },
        portfolio_inquiries: { th: 'กล่องข้อความ', en: 'Inquiries' },
        portfolio_passkeys: { th: 'Passkey', en: 'Passkeys' },
    }
    if (labels[name]) return labels[name][locale]
    return name.replace('portfolio_', '').replace(/_/g, ' ').toUpperCase()
}

function formatActionLabel(action: string, locale: Locale): string {
    if (locale === 'en') return action
    switch (action) {
        case 'INSERT':
            return 'เพิ่มข้อมูล'
        case 'UPDATE':
            return 'แก้ไข'
        case 'DELETE':
            return 'ลบข้อมูล'
        default:
            return action
    }
}

function formatActorLabel(email: string, locale: Locale): string {
    if (email === 'system@retention') {
        return locale === 'th' ? 'ระบบอัตโนมัติ (Retention)' : 'System (Retention)'
    }
    return email
}

function formatFieldValue(value: unknown, locale: Locale): string {
    if (value === null || value === undefined || value === '') {
        return locale === 'th' ? '(ว่าง)' : '(empty)'
    }
    if (typeof value === 'boolean') {
        return value ? (locale === 'th' ? 'ใช่' : 'Yes') : locale === 'th' ? 'ไม่ใช่' : 'No'
    }
    if (typeof value === 'string') {
        return value.length > 140 ? `${value.slice(0, 140)}…` : value
    }
    if (Array.isArray(value)) {
        const preview = value.slice(0, 4).map((item) => (typeof item === 'string' ? item : JSON.stringify(item))).join(', ')
        return value.length > 4 ? `${preview} (+${value.length - 4})` : preview || '[]'
    }
    const serialized = JSON.stringify(value)
    return serialized.length > 140 ? `${serialized.slice(0, 140)}…` : serialized
}

interface FieldDiff {
    key: string
    before: unknown
    after: unknown
}

function computeChangedFields(oldData: unknown, newData: unknown): FieldDiff[] {
    if (!isRecord(oldData) || !isRecord(newData)) return []
    const keys = new Set([...Object.keys(oldData), ...Object.keys(newData)])
    const diffs: FieldDiff[] = []
    for (const key of keys) {
        if (key === 'updated_at' || key === 'created_at') continue
        const before = oldData[key]
        const after = newData[key]
        if (JSON.stringify(before) !== JSON.stringify(after)) {
            diffs.push({ key, before, after })
        }
    }
    return diffs
}

function pickRecordTitle(data: unknown): string | null {
    if (!isRecord(data)) return null
    for (const key of ['title', 'full_name', 'company', 'category', 'device_name', 'sender_name']) {
        const val = data[key]
        if (typeof val === 'string' && val.trim()) return val.trim()
    }
    return null
}

function buildRowSummary(log: AuditLogRow, locale: Locale): string {
    if (log.table_name === 'retention_policy') {
        const report = parseRetentionReport(log.new_data)
        if (report) {
            const totalFiles = report.inquiries.attachmentsRemoved + report.orphanAttachments.removed
            if (locale === 'th') {
                return `ลบ Audit Log ${report.auditLogs.deleted} · ข้อความ ${report.inquiries.deleted} · ไฟล์แนบ ${totalFiles}`
            }
            return `Purged ${report.auditLogs.deleted} audit logs · ${report.inquiries.deleted} inquiries · ${totalFiles} files`
        }
    }

    if (log.action === 'UPDATE') {
        const diffs = computeChangedFields(log.old_data, log.new_data)
        if (diffs.length > 0) {
            const preview = diffs
                .slice(0, 3)
                .map((d) => d.key)
                .join(', ')
            const more = diffs.length > 3 ? ` +${diffs.length - 3}` : ''
            return locale === 'th'
                ? `แก้ไข ${diffs.length} ฟิลด์ (${preview}${more})`
                : `Updated ${diffs.length} fields (${preview}${more})`
        }
        return locale === 'th' ? 'อัปเดตข้อมูล' : 'Record updated'
    }

    const title = pickRecordTitle(log.new_data) || pickRecordTitle(log.old_data)
    if (title) {
        return log.action === 'INSERT'
            ? locale === 'th'
                ? `เพิ่ม "${title}"`
                : `Added "${title}"`
            : locale === 'th'
              ? `ลบ "${title}"`
              : `Deleted "${title}"`
    }

    return locale === 'th' ? 'ดูรายละเอียดรายการ' : 'View event details'
}

export default function AuditLog() {
    const { locale } = useLanguage()
    const [logs, setLogs] = useState<AuditLogRow[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [expandedId, setExpandedId] = useState<string | null>(null)

    const [retentionBusy, setRetentionBusy] = useState<'preview' | 'run' | null>(null)
    const [confirmRun, setConfirmRun] = useState(false)
    const [retentionResult, setRetentionResult] = useState<RetentionReportData | null>(null)
    const [retentionError, setRetentionError] = useState('')

    const fetchLogs = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true)
        } else {
            setLoading(true)
        }
        setErrorMessage('')

        try {
            const result = await getAuditLogsAction()
            if (!result.ok) {
                throw new Error(result.error || 'Failed to load logs')
            }
            setLogs(result.data || [])
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            setErrorMessage(
                msg ||
                    (locale === 'th'
                        ? 'ไม่สามารถโหลดประวัติกิจกรรมได้'
                        : 'Unable to load activity logs.')
            )
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [locale])

    useEffect(() => {
        fetchLogs()
    }, [fetchLogs])

    async function handleRetention(mode: 'preview' | 'run') {
        setRetentionBusy(mode)
        setRetentionError('')
        try {
            const response = await fetch('/api/cron/retention', {
                method: mode === 'run' ? 'POST' : 'GET',
                cache: 'no-store',
            })
            const data = (await response.json()) as RetentionApiResponse
            if (!response.ok && response.status !== 207) {
                throw new Error(data.error || 'Retention request failed')
            }
            setRetentionResult(data.report || null)
            setConfirmRun(false)
            if (mode === 'run') {
                await fetchLogs(true)
            }
        } catch (error) {
            setRetentionError(
                error instanceof Error
                    ? error.message
                    : locale === 'th'
                      ? 'ไม่สามารถรันระบบ Retention ได้'
                      : 'Failed to run retention.'
            )
        } finally {
            setRetentionBusy(null)
        }
    }

    const getActionColor = (action: string) => {
        switch (action) {
            case 'INSERT':
                return 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30'
            case 'UPDATE':
                return 'text-sky-300 bg-sky-500/15 border-sky-400/30'
            case 'DELETE':
                return 'text-red-300 bg-red-500/15 border-red-400/30'
            default:
                return 'text-slate-300 bg-white/10 border-white/15'
        }
    }

    function renderDetailPanel(log: AuditLogRow) {
        const retentionReport =
            log.table_name === 'retention_policy' ? parseRetentionReport(log.new_data) : null

        if (retentionReport) {
            const totalFiles =
                retentionReport.inquiries.attachmentsRemoved +
                retentionReport.orphanAttachments.removed
            const duration = formatDuration(
                retentionReport.startedAt,
                retentionReport.finishedAt,
                locale
            )
            const hasErrors = retentionReport.errors.length > 0

            return (
                <div className="space-y-3">
                    {/* Status & Run Meta */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                                    hasErrors
                                        ? 'bg-red-500/15 border-red-400/35 text-red-200'
                                        : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                                }`}
                            >
                                {hasErrors
                                    ? locale === 'th'
                                        ? `พบข้อผิดพลาด ${retentionReport.errors.length} รายการ`
                                        : `${retentionReport.errors.length} error(s)`
                                    : locale === 'th'
                                      ? 'ดำเนินการสำเร็จ · ไม่มีข้อผิดพลาด'
                                      : 'Completed · No errors'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[11px] text-slate-300">
                                {retentionReport.dryRun
                                    ? locale === 'th'
                                        ? 'โหมดดูตัวอย่าง (ยังไม่ลบจริง)'
                                        : 'Dry-run preview'
                                    : locale === 'th'
                                      ? 'โหมดลบข้อมูลจริง'
                                      : 'Live purge'}
                            </span>
                        </div>
                        {duration && (
                            <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                                {locale === 'th' ? `ใช้เวลา ${duration}` : `Duration: ${duration}`}
                            </span>
                        )}
                    </div>

                    {/* 3 Readable Stat Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="p-3 rounded-xl bg-white/[0.035] border border-white/10 space-y-1">
                            <p className="text-[11px] text-[var(--text-muted)]">
                                {locale === 'th'
                                    ? 'ข้อความติดต่อที่ลบ (เกิน 12 เดือน)'
                                    : 'Inquiries Purged (> 12 mo)'}
                            </p>
                            <p className="text-lg font-bold text-white tabular-nums">
                                {retentionReport.inquiries.deleted}{' '}
                                <span className="text-xs font-normal text-[var(--text-muted)]">
                                    {locale === 'th' ? 'รายการ' : 'items'}
                                </span>
                            </p>
                            <p className="text-[11px] text-slate-400">
                                {locale === 'th' ? 'ตัดรอบก่อน ' : 'Cutoff: '}
                                {formatDateOnly(retentionReport.cutoffs.inquiries, locale)}
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-white/[0.035] border border-white/10 space-y-1">
                            <p className="text-[11px] text-[var(--text-muted)]">
                                {locale === 'th' ? 'ไฟล์แนบที่ลบ' : 'Attachments Removed'}
                            </p>
                            <p className="text-lg font-bold text-white tabular-nums">
                                {totalFiles}{' '}
                                <span className="text-xs font-normal text-[var(--text-muted)]">
                                    {locale === 'th' ? 'ไฟล์' : 'files'}
                                </span>
                            </p>
                            <p className="text-[11px] text-slate-400">
                                {locale === 'th'
                                    ? `ผูกข้อความ ${retentionReport.inquiries.attachmentsRemoved} · ไฟล์ตกค้าง ${retentionReport.orphanAttachments.removed}`
                                    : `Linked ${retentionReport.inquiries.attachmentsRemoved} · Orphan ${retentionReport.orphanAttachments.removed}`}
                            </p>
                        </div>

                        <div className="p-3 rounded-xl bg-white/[0.035] border border-white/10 space-y-1">
                            <p className="text-[11px] text-[var(--text-muted)]">
                                {locale === 'th'
                                    ? 'ประวัติกิจกรรมที่ลบ (เกิน 6 เดือน)'
                                    : 'Audit Logs Purged (> 6 mo)'}
                            </p>
                            <p className="text-lg font-bold text-white tabular-nums">
                                {retentionReport.auditLogs.deleted}{' '}
                                <span className="text-xs font-normal text-[var(--text-muted)]">
                                    {locale === 'th' ? 'รายการ' : 'rows'}
                                </span>
                            </p>
                            <p className="text-[11px] text-slate-400">
                                {locale === 'th' ? 'ตัดรอบก่อน ' : 'Cutoff: '}
                                {formatDateOnly(retentionReport.cutoffs.auditLogs, locale)}
                            </p>
                        </div>
                    </div>

                    {hasErrors && (
                        <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-400/30 text-xs text-red-200 space-y-1">
                            <p className="font-semibold">
                                {locale === 'th' ? 'รายการข้อผิดพลาด:' : 'Errors:'}
                            </p>
                            <ul className="list-disc list-inside space-y-0.5">
                                {retentionReport.errors.map((err, i) => (
                                    <li key={i}>{err}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Collapsible Raw JSON for Technical Inspection */}
                    <details className="text-[11px]">
                        <summary className="cursor-pointer text-[var(--text-muted)] hover:text-slate-200 transition-colors select-none">
                            {locale === 'th' ? 'ดูข้อมูลดิบ (JSON)' : 'View raw JSON'}
                        </summary>
                        <pre className="mt-2 p-3 rounded-xl bg-black/50 border border-white/10 overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-300">
                            {JSON.stringify(retentionReport, null, 2)}
                        </pre>
                    </details>
                </div>
            )
        }

        const diffs = log.action === 'UPDATE' ? computeChangedFields(log.old_data, log.new_data) : []
        const snapshot = isRecord(log.new_data)
            ? log.new_data
            : isRecord(log.old_data)
              ? log.old_data
              : null

        return (
            <div className="space-y-3">
                {diffs.length > 0 ? (
                    <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                            {locale === 'th' ? 'ฟิลด์ที่มีการเปลี่ยนแปลง' : 'Changed fields'}
                        </p>
                        <div className="divide-y divide-white/[0.06] rounded-xl border border-white/10 bg-white/[0.025] overflow-hidden">
                            {diffs.map((diff) => (
                                <div
                                    key={diff.key}
                                    className="p-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs"
                                >
                                    <div className="sm:col-span-3 font-mono text-[11px] text-indigo-300 break-all">
                                        {diff.key}
                                    </div>
                                    <div className="sm:col-span-4 text-red-300/85 break-words">
                                        <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                                            {locale === 'th' ? 'เดิม' : 'Before'}
                                        </span>
                                        {formatFieldValue(diff.before, locale)}
                                    </div>
                                    <div className="sm:col-span-5 text-emerald-300 break-words">
                                        <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block">
                                            {locale === 'th' ? 'ใหม่' : 'After'}
                                        </span>
                                        {formatFieldValue(diff.after, locale)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : snapshot ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {Object.entries(snapshot)
                            .filter(([k]) => k !== 'updated_at' && k !== 'created_at')
                            .slice(0, 8)
                            .map(([key, value]) => (
                                <div
                                    key={key}
                                    className="p-2.5 rounded-xl bg-white/[0.025] border border-white/10 text-xs"
                                >
                                    <p className="font-mono text-[10px] text-indigo-300">{key}</p>
                                    <p className="text-slate-200 mt-0.5 break-words">
                                        {formatFieldValue(value, locale)}
                                    </p>
                                </div>
                            ))}
                    </div>
                ) : null}

                <details className="text-[11px]">
                    <summary className="cursor-pointer text-[var(--text-muted)] hover:text-slate-200 transition-colors select-none">
                        {locale === 'th' ? 'ดูข้อมูลดิบ (JSON)' : 'View raw JSON'}
                    </summary>
                    <pre className="mt-2 p-3 rounded-xl bg-black/50 border border-white/10 overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-300">
                        {JSON.stringify({ before: log.old_data, after: log.new_data }, null, 2)}
                    </pre>
                </details>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12" role="status" aria-label="Loading activity logs">
                <div className="animate-spin h-8 w-8 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full" />
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {/* Automated Data Retention Control Panel */}
            <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.03] space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                            <ShieldCheckIcon className="w-4 h-4 text-emerald-300 shrink-0" />
                            <span>
                                {locale === 'th'
                                    ? 'นโยบายลบข้อมูลอัตโนมัติ (Data Retention)'
                                    : 'Automated Data Retention'}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                            <span className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10">
                                {locale === 'th'
                                    ? 'ข้อความ/ไฟล์แนบ: 12 เดือน'
                                    : 'Inquiries & Files: 12 mo'}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10">
                                {locale === 'th' ? 'Audit Log: 6 เดือน' : 'Audit Logs: 6 mo'}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-400/25 text-indigo-200">
                                <ClockIcon className="w-3 h-3" />
                                <span>
                                    {locale === 'th' ? 'รันอัตโนมัติทุกวัน 03:00 น.' : 'Daily 03:00 TH'}
                                </span>
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => handleRetention('preview')}
                            disabled={retentionBusy !== null}
                            className="min-h-[34px] px-3 rounded-xl bg-white/[0.06] border border-white/10 hover:bg-white/12 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <span>
                                {retentionBusy === 'preview'
                                    ? locale === 'th'
                                        ? 'กำลังตรวจ...'
                                        : 'Checking...'
                                    : locale === 'th'
                                      ? 'ดูตัวอย่างที่จะลบ'
                                      : 'Preview (Dry-Run)'}
                            </span>
                        </button>

                        {confirmRun ? (
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => handleRetention('run')}
                                    disabled={retentionBusy !== null}
                                    className="min-h-[34px] px-3 rounded-xl bg-red-500 hover:bg-red-600 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                                >
                                    {retentionBusy === 'run'
                                        ? locale === 'th'
                                            ? 'กำลังลบ...'
                                            : 'Running...'
                                        : locale === 'th'
                                          ? 'ยืนยันลบข้อมูลหมดอายุ'
                                          : 'Confirm Purge'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setConfirmRun(false)}
                                    disabled={retentionBusy !== null}
                                    className="min-h-[34px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
                                >
                                    {locale === 'th' ? 'ยกเลิก' : 'Cancel'}
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setConfirmRun(true)}
                                disabled={retentionBusy !== null}
                                className="min-h-[34px] px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-xs font-semibold text-red-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                            >
                                <TrashIcon className="w-3.5 h-3.5" />
                                <span>{locale === 'th' ? 'รันทันที' : 'Run Now'}</span>
                            </button>
                        )}
                    </div>
                </div>

                {retentionError && (
                    <div
                        role="alert"
                        className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-xs"
                    >
                        {retentionError}
                    </div>
                )}

                {retentionResult && (
                    <div
                        role="status"
                        className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-slate-200 flex flex-wrap items-center justify-between gap-2"
                    >
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
                            <span className="font-semibold text-emerald-300">
                                {retentionResult.dryRun
                                    ? locale === 'th'
                                        ? 'ตัวอย่าง (ยังไม่ลบจริง):'
                                        : 'Dry-run preview:'
                                    : locale === 'th'
                                      ? 'ลบเรียบร้อย:'
                                      : 'Purged:'}
                            </span>
                            <span>
                                {locale === 'th' ? 'ข้อความติดต่อ' : 'Inquiries'}:{' '}
                                <strong>{retentionResult.inquiries.deleted}</strong>
                            </span>
                            <span>
                                {locale === 'th' ? 'ไฟล์แนบ' : 'Files'}:{' '}
                                <strong>
                                    {retentionResult.inquiries.attachmentsRemoved +
                                        retentionResult.orphanAttachments.removed}
                                </strong>
                            </span>
                            <span>
                                Audit Log: <strong>{retentionResult.auditLogs.deleted}</strong>
                            </span>
                        </div>
                        {retentionResult.errors.length > 0 && (
                            <span className="text-red-300">
                                {locale === 'th'
                                    ? `ข้อผิดพลาด: ${retentionResult.errors.join(', ')}`
                                    : `Errors: ${retentionResult.errors.join(', ')}`}
                            </span>
                        )}
                    </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                    {locale === 'th' ? `${logs.length} รายการล่าสุด` : `Latest ${logs.length}`}
                </span>
                <button
                    type="button"
                    onClick={() => fetchLogs(true)}
                    disabled={refreshing}
                    className="min-h-[34px] px-3 rounded-xl bg-white/[0.06] border border-white/10 hover:bg-white/12 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                    <RefreshIcon className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                    <span>{locale === 'th' ? 'รีเฟรช' : 'Refresh'}</span>
                </button>
            </div>

            {errorMessage && (
                <div
                    role="alert"
                    className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-xs flex flex-wrap items-center justify-between gap-3"
                >
                    <span>{errorMessage}</span>
                    <button
                        type="button"
                        onClick={() => fetchLogs(true)}
                        className="px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-xs font-semibold text-red-200 cursor-pointer"
                    >
                        {locale === 'th' ? 'ลองใหม่' : 'Retry'}
                    </button>
                </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/[0.04] border-b border-white/10 text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-bold">
                                <th className="px-4 py-3 whitespace-nowrap">
                                    {locale === 'th' ? 'วัน-เวลา' : 'Time'}
                                </th>
                                <th className="px-4 py-3 whitespace-nowrap">
                                    {locale === 'th' ? 'ผู้ใช้' : 'Actor'}
                                </th>
                                <th className="px-4 py-3 whitespace-nowrap">
                                    {locale === 'th' ? 'การกระทำ' : 'Action'}
                                </th>
                                <th className="px-4 py-3 whitespace-nowrap">
                                    {locale === 'th' ? 'หมวดหมู่' : 'Category'}
                                </th>
                                <th className="px-4 py-3">
                                    {locale === 'th' ? 'สรุปรายการ' : 'Summary'}
                                </th>
                                <th className="px-4 py-3 whitespace-nowrap text-right">
                                    {locale === 'th' ? 'รายละเอียด' : 'Details'}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-[var(--text-muted)] text-xs">
                                        {locale === 'th' ? 'ยังไม่มีประวัติ' : 'No activity logs.'}
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => {
                                    const isExpanded = expandedId === log.id
                                    return (
                                        <Fragment key={log.id}>
                                            <tr className="hover:bg-white/[0.03] transition-colors">
                                                <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-slate-300 tabular-nums">
                                                    {new Date(log.created_at).toLocaleString(
                                                        locale === 'th' ? 'th-TH' : 'en-US'
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-200">
                                                    {formatActorLabel(log.user_email, locale)}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <span
                                                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getActionColor(
                                                            log.action
                                                        )}`}
                                                    >
                                                        {formatActionLabel(log.action, locale)}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-xs text-[var(--text-secondary)] font-semibold">
                                                    {formatTableLabel(log.table_name, locale)}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-slate-200 min-w-[200px]">
                                                    {buildRowSummary(log, locale)}
                                                </td>
                                                <td className="px-4 py-3 whitespace-nowrap text-right text-xs">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setExpandedId(isExpanded ? null : log.id)
                                                        }
                                                        aria-expanded={isExpanded}
                                                        className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/12 border border-white/10 text-[var(--accent-tertiary)] hover:text-white font-semibold transition-colors cursor-pointer"
                                                    >
                                                        {isExpanded
                                                            ? locale === 'th'
                                                                ? 'ซ่อน'
                                                                : 'Hide'
                                                            : locale === 'th'
                                                              ? 'ดูรายละเอียด'
                                                              : 'Details'}
                                                    </button>
                                                </td>
                                            </tr>

                                            {isExpanded && (
                                                <tr className="bg-black/30">
                                                    <td colSpan={6} className="px-4 py-4">
                                                        {renderDetailPanel(log)}
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
