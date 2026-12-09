'use client'

import { useCallback, useEffect, useState } from 'react'
import { getAuditLogsAction, type AuditLogRow } from '@/lib/admin-actions'
import { useLanguage } from '@/lib/context/language-context'
import { RefreshIcon } from '@/components/Icons'

export default function AuditLog() {
    const { locale } = useLanguage()
    const [logs, setLogs] = useState<AuditLogRow[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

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
