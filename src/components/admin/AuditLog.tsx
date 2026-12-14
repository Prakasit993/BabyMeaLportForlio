'use client'

import { useCallback, useEffect, useState } from 'react'
import { getAuditLogsAction, type AuditLogRow } from '@/lib/admin-actions'
import { useLanguage } from '@/lib/context/language-context'
import { ClockIcon, RefreshIcon, ShieldCheckIcon, TrashIcon } from '@/components/Icons'

interface RetentionApiResponse {
    policy?: { inquiryMonths: number; auditLogMonths: number }
    report?: {
        dryRun: boolean
        finishedAt: string
        cutoffs: { inquiries: string; auditLogs: string }
        inquiries: { deleted: number; attachmentsRemoved: number }
        orphanAttachments: { removed: number }
        auditLogs: { deleted: number }
        hasMore: boolean
        errors: string[]
    }
    error?: string
}

export default function AuditLog() {
    const { locale } = useLanguage()
    const [logs, setLogs] = useState<AuditLogRow[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    const [retentionBusy, setRetentionBusy] = useState<'preview' | 'run' | null>(null)
    const [confirmRun, setConfirmRun] = useState(false)
    const [retentionResult, setRetentionResult] = useState<RetentionApiResponse['report'] | null>(null)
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

    const formatTableName = (name: string) =>
        name.replace('portfolio_', '').replace(/_/g, ' ').toUpperCase()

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
                                <th className="px-4 py-3">{locale === 'th' ? 'วัน-เวลา' : 'Time'}</th>
                                <th className="px-4 py-3">{locale === 'th' ? 'ผู้ใช้' : 'User'}</th>
                                <th className="px-4 py-3">{locale === 'th' ? 'การกระทำ' : 'Action'}</th>
                                <th className="px-4 py-3">{locale === 'th' ? 'ตาราง' : 'Table'}</th>
                                <th className="px-4 py-3">{locale === 'th' ? 'ข้อมูล' : 'Data'}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-10 text-center text-[var(--text-muted)] text-xs">
                                        {locale === 'th' ? 'ยังไม่มีประวัติ' : 'No activity logs.'}
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-white/[0.03] transition-colors">
                                        <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-slate-300 tabular-nums">
                                            {new Date(log.created_at).toLocaleString(locale === 'th' ? 'th-TH' : 'en-US')}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-200">
                                            {log.user_email}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span
                                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${getActionColor(
                                                    log.action
                                                )}`}
                                            >
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-xs text-[var(--text-secondary)] font-semibold">
                                            {formatTableName(log.table_name)}
                                        </td>
                                        <td className="px-4 py-3 text-xs">
                                            <details className="cursor-pointer group">
                                                <summary className="text-[var(--accent-tertiary)] hover:text-white transition-colors font-medium">
                                                    {locale === 'th' ? 'ดูข้อมูล' : 'Inspect'}
                                                </summary>
                                                <div className="mt-2 p-2.5 rounded-xl bg-black/45 border border-white/10 overflow-x-auto max-w-md">
                                                    <pre className="text-[11px] leading-relaxed font-mono text-slate-300">
                                                        {JSON.stringify(
                                                            {
                                                                before: log.old_data,
                                                                after: log.new_data,
                                                            },
                                                            null,
                                                            2
                                                        )}
                                                    </pre>
                                                </div>
                                            </details>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
