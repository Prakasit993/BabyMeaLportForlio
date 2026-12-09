'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLanguage } from '@/lib/context/language-context'
import { buildDownloadHref, formatFileSize } from '@/lib/format'
import {
    ArrowUpRightIcon,
    CheckIcon,
    DownloadIcon,
    InboxIcon,
    MailIcon,
    PaperclipIcon,
    RefreshIcon,
    TrashIcon,
} from '@/components/Icons'
import type { Inquiry, InquiryStatus } from '@/lib/types'

type FilterStatus = 'all' | InquiryStatus

export default function InquiriesInbox() {
    const { locale, t } = useLanguage()
    const [inquiries, setInquiries] = useState<Inquiry[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [schemaMissing, setSchemaMissing] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
    const [busyId, setBusyId] = useState<string | null>(null)

    const fetchInquiries = useCallback(
        async (isRefresh = false) => {
            if (isRefresh) {
                setRefreshing(true)
            } else {
                setLoading(true)
            }
            setErrorMessage('')

            try {
                const response = await fetch('/api/inquiries', { cache: 'no-store' })
                const data = (await response.json()) as {
                    inquiries?: Inquiry[]
                    schemaMissing?: boolean
                    error?: string
                }

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to load inquiries')
                }

                setSchemaMissing(Boolean(data.schemaMissing))
                setInquiries(data.inquiries || [])
            } catch (error) {
                setErrorMessage(
                    error instanceof Error
                        ? error.message
                        : locale === 'en'
                          ? 'Unable to load inbox messages.'
                          : 'ไม่สามารถโหลดกล่องข้อความได้'
                )
            } finally {
                setLoading(false)
                setRefreshing(false)
            }
        },
        [locale]
    )

    useEffect(() => {
        fetchInquiries()
    }, [fetchInquiries])

    const counts = useMemo(() => {
        return {
            all: inquiries.length,
            new: inquiries.filter((i) => i.status === 'new').length,
            read: inquiries.filter((i) => i.status === 'read').length,
            replied: inquiries.filter((i) => i.status === 'replied').length,
        }
    }, [inquiries])

    const filteredInquiries = useMemo(() => {
        if (filterStatus === 'all') return inquiries
        return inquiries.filter((item) => item.status === filterStatus)
    }, [filterStatus, inquiries])

    async function updateStatus(id: string, status: InquiryStatus) {
        setBusyId(id)
        try {
            const response = await fetch('/api/inquiries', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status }),
            })
            if (!response.ok) throw new Error('Update failed')
            setInquiries((prev) =>
                prev.map((item) => (item.id === id ? { ...item, status } : item))
            )
        } catch {
            setErrorMessage(
                locale === 'en' ? 'Failed to update status.' : 'ไม่สามารถอัปเดตสถานะได้'
            )
        } finally {
            setBusyId(null)
        }
    }

    async function confirmDelete(id: string) {
        setBusyId(id)
        try {
            const response = await fetch(`/api/inquiries?id=${encodeURIComponent(id)}`, {
                method: 'DELETE',
            })
            if (!response.ok) throw new Error('Delete failed')
            setInquiries((prev) => prev.filter((item) => item.id !== id))
            setPendingDeleteId(null)
        } catch {
            setErrorMessage(
                locale === 'en' ? 'Failed to delete inquiry.' : 'ไม่สามารถลบข้อความได้'
            )
        } finally {
            setBusyId(null)
        }
    }

    const getStatusBadge = (status: InquiryStatus) => {
        switch (status) {
            case 'new':
                return {
                    label: locale === 'en' ? 'Unread' : 'ยังไม่อ่าน',
                    cls: 'bg-indigo-500/20 border-indigo-400/35 text-indigo-200',
                }
            case 'read':
                return {
                    label: locale === 'en' ? 'Read' : 'อ่านแล้ว',
                    cls: 'bg-white/10 border-white/15 text-slate-300',
                }
            case 'replied':
                return {
                    label: locale === 'en' ? 'Replied' : 'ตอบกลับแล้ว',
                    cls: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
                }
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center p-12" role="status" aria-label="Loading inbox">
                <div className="animate-spin h-8 w-8 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full" />
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {/* Compact Filter + Refresh Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-1.5">
                    {(
                        [
                            { id: 'all', label: locale === 'en' ? 'All' : 'ทั้งหมด', count: counts.all },
                            { id: 'new', label: locale === 'en' ? 'Unread' : 'ใหม่', count: counts.new },
                            { id: 'read', label: locale === 'en' ? 'Read' : 'อ่านแล้ว', count: counts.read },
                            { id: 'replied', label: locale === 'en' ? 'Replied' : 'ตอบแล้ว', count: counts.replied },
                        ] as const
                    ).map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setFilterStatus(item.id)}
                            aria-pressed={filterStatus === item.id}
                            className={`min-h-[34px] px-3 py-1 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                                filterStatus === item.id
                                    ? 'bg-[var(--accent-primary)] border-indigo-400/50 text-white'
                                    : 'bg-white/[0.04] border-white/10 text-[var(--text-secondary)] hover:text-white'
                            }`}
                        >
                            <span>{item.label}</span>
                            <span className="px-1.5 py-0.5 rounded-full bg-black/25 text-[10px] tabular-nums">
                                {item.count}
                            </span>
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => fetchInquiries(true)}
                    disabled={refreshing}
                    className="min-h-[34px] px-3 rounded-xl bg-white/[0.06] border border-white/10 hover:bg-white/12 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                    <RefreshIcon className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                    <span>{locale === 'en' ? 'Refresh' : 'รีเฟรช'}</span>
                </button>
            </div>

            {schemaMissing && (
                <div
                    role="alert"
                    className="px-4 py-3 rounded-xl bg-sky-500/10 border border-sky-400/30 text-sky-100 text-xs"
                >
                    {locale === 'en'
                        ? 'Run portfolio_inquiries_and_files.sql in Supabase SQL Editor to enable Inbox.'
                        : 'รัน portfolio_inquiries_and_files.sql ใน Supabase SQL Editor เพื่อเปิดใช้งานกล่องข้อความ'}
                </div>
            )}

            {errorMessage && (
                <div
                    role="alert"
                    className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-xs"
                >
                    {errorMessage}
                </div>
            )}

            {/* Messages List */}
            {filteredInquiries.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] text-center space-y-2">
                    <InboxIcon className="w-7 h-7 text-[var(--text-muted)] mx-auto" />
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                        {locale === 'en' ? 'No messages.' : 'ยังไม่มีข้อความ'}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredInquiries.map((inquiry) => {
                        const badge = getStatusBadge(inquiry.status)
                        const isBusy = busyId === inquiry.id

                        return (
                            <article
                                key={inquiry.id}
                                className={`p-4 rounded-2xl border transition-colors ${
                                    inquiry.status === 'new'
                                        ? 'bg-indigo-500/[0.07] border-indigo-400/30'
                                        : 'bg-white/[0.025] border-white/10'
                                }`}
                            >
                                <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-bold text-white">
                                                {inquiry.sender_name}
                                            </h3>
                                            <span
                                                className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${badge.cls}`}
                                            >
                                                {badge.label}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-medium text-slate-300">
                                                {inquiry.project_type}
                                            </span>
                                        </div>
                                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--text-muted)]">
                                            <a
                                                href={`mailto:${inquiry.sender_email}`}
                                                className="text-[var(--accent-tertiary)] hover:underline"
                                            >
                                                {inquiry.sender_email}
                                            </a>
                                            {inquiry.contact_channel && <span>{inquiry.contact_channel}</span>}
                                            <span className="tabular-nums">
                                                {new Date(inquiry.created_at).toLocaleString(
                                                    locale === 'th' ? 'th-TH' : 'en-US'
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line bg-black/20 rounded-xl p-3 border border-white/[0.06]">
                                    {inquiry.message}
                                </p>

                                {/* Attachment Card */}
                                {inquiry.attachment_url && (
                                    <div className="mt-2.5 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <PaperclipIcon className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                                            <span className="text-xs font-semibold text-white truncate">
                                                {inquiry.attachment_name || 'Attachment'}
                                            </span>
                                            {inquiry.attachment_size && (
                                                <span className="text-[11px] text-[var(--text-muted)]">
                                                    · {formatFileSize(inquiry.attachment_size)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <a
                                                href={buildDownloadHref(
                                                    inquiry.attachment_url,
                                                    inquiry.attachment_name || 'attachment'
                                                )}
                                                className="min-h-[32px] px-2.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/35 text-xs font-semibold text-indigo-200 hover:text-white inline-flex items-center gap-1"
                                            >
                                                <DownloadIcon className="w-3.5 h-3.5" />
                                                <span>{locale === 'en' ? 'Download' : 'โหลด'}</span>
                                            </a>
                                            <a
                                                href={inquiry.attachment_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="min-h-[32px] px-2.5 rounded-lg bg-white/[0.06] hover:bg-white/12 text-xs font-semibold text-slate-200 inline-flex items-center gap-1"
                                            >
                                                <span>{locale === 'en' ? 'Open' : 'เปิด'}</span>
                                                <ArrowUpRightIcon className="w-3 h-3" />
                                            </a>
                                        </div>
                                    </div>
                                )}

                                {/* Action Row */}
                                <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <a
                                            href={`mailto:${inquiry.sender_email}?subject=${encodeURIComponent(
                                                `Re: ${inquiry.project_type} inquiry`
                                            )}`}
                                            className="min-h-[32px] px-3 rounded-lg bg-white/[0.07] hover:bg-white/15 border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                                        >
                                            <MailIcon className="w-3.5 h-3.5" />
                                            <span>{locale === 'en' ? 'Reply' : 'ตอบอีเมล'}</span>
                                        </a>

                                        {inquiry.status === 'new' && (
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateStatus(inquiry.id, 'read')}
                                                className="min-h-[32px] px-2.5 rounded-lg bg-white/[0.05] hover:bg-white/12 border border-white/10 text-xs font-semibold text-slate-200 cursor-pointer disabled:opacity-50"
                                            >
                                                {locale === 'en' ? 'Read' : 'อ่านแล้ว'}
                                            </button>
                                        )}

                                        {inquiry.status !== 'replied' && (
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => updateStatus(inquiry.id, 'replied')}
                                                className="min-h-[32px] px-2.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                            >
                                                <CheckIcon className="w-3.5 h-3.5" />
                                                <span>{locale === 'en' ? 'Replied' : 'ตอบแล้ว'}</span>
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        {pendingDeleteId === inquiry.id ? (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => confirmDelete(inquiry.id)}
                                                    className="min-h-[32px] px-2.5 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 cursor-pointer"
                                                >
                                                    {locale === 'en' ? 'Confirm' : 'ยืนยัน'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setPendingDeleteId(null)}
                                                    className="min-h-[32px] px-2.5 rounded-lg bg-white/10 text-slate-200 text-xs font-semibold hover:bg-white/15 cursor-pointer"
                                                >
                                                    {locale === 'en' ? 'Cancel' : 'ยกเลิก'}
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setPendingDeleteId(inquiry.id)}
                                                aria-label={locale === 'en' ? 'Delete message' : 'ลบข้อความ'}
                                                className="min-h-[32px] px-2.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                            >
                                                <TrashIcon className="w-3.5 h-3.5" />
                                                <span>{locale === 'en' ? 'Delete' : 'ลบ'}</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
