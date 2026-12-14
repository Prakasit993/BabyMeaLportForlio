'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useLanguage } from '@/lib/context/language-context'
import {
    buildDownloadHref,
    formatFileSize,
    getLocalizedText,
} from '@/lib/format'
import SpotlightCard from '@/components/fx/SpotlightCard'
import {
    ArrowUpRightIcon,
    CheckIcon,
    CloseIcon,
    DownloadIcon,
    FileTextIcon,
    MailIcon,
    PaperclipIcon,
    SendIcon,
    ShieldCheckIcon,
    UploadIcon,
} from '@/components/Icons'
import type { DownloadableDocument, Profile } from '@/lib/types'

interface ContactSectionProps {
    profile: Profile | null
}

const MAX_FILE_BYTES = 10 * 1024 * 1024 // 10 MB
const ACCEPT_ATTR = '.pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip'

export default function ContactSection({ profile }: ContactSectionProps) {
    const { locale, t } = useLanguage()

    const resumeUrl = profile?.social_links?.resume_url
    const resumeFilename =
        profile?.social_links?.resume_filename ||
        `${profile?.full_name_en || profile?.full_name || 'Portfolio'}-Resume.pdf`
    const extraDocuments: DownloadableDocument[] = profile?.social_links?.documents || []

    const [senderName, setSenderName] = useState('')
    const [senderEmail, setSenderEmail] = useState('')
    const [contactChannel, setContactChannel] = useState('')
    const [projectType, setProjectType] = useState('web_app')
    const [message, setMessage] = useState('')
    const [honeypot, setHoneypot] = useState('')
    const [attachment, setAttachment] = useState<File | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [submittedInfo, setSubmittedInfo] = useState<{
        name: string
        fileName?: string
    } | null>(null)
    const [errorState, setErrorState] = useState<{
        message: string
        allowMailtoFallback?: boolean
    } | null>(null)

    const fileInputRef = useRef<HTMLInputElement>(null)

    const projectTypeOptions =
        locale === 'en'
            ? [
                  { value: 'web_app', label: 'Web App / Business System' },
                  { value: 'dashboard', label: 'Realtime Dashboard / KPI' },
                  { value: 'ai_agent', label: 'AI Agent / Chatbot' },
                  { value: 'automation', label: 'Workflow Automation (n8n / API)' },
                  { value: 'hiring', label: 'Job Opportunity / Interview' },
                  { value: 'general', label: 'General Inquiry' },
              ]
            : [
                  { value: 'web_app', label: 'พัฒนา Web App / ระบบธุรกิจ' },
                  { value: 'dashboard', label: 'แดชบอร์ดเรียลไทม์ / KPI Monitoring' },
                  { value: 'ai_agent', label: 'พัฒนา AI Agent / แชตบอตธุรกิจ' },
                  { value: 'automation', label: 'ระบบอัตโนมัติ (Workflow Automation / n8n)' },
                  { value: 'hiring', label: 'ติดต่อสมัครงาน / สัมภาษณ์' },
                  { value: 'general', label: 'สอบถามข้อมูลทั่วไป' },
              ]

    function handleSelectFile(file: File | null) {
        if (!file) return
        if (file.size > MAX_FILE_BYTES) {
            setErrorState({
                message:
                    locale === 'en'
                        ? 'Attachment must not exceed 10 MB.'
                        : 'ขนาดไฟล์แนบต้องไม่เกิน 10 MB',
            })
            return
        }
        setErrorState(null)
        setAttachment(file)
    }

    function handleDrop(event: React.DragEvent<HTMLDivElement>) {
        event.preventDefault()
        setIsDragging(false)
        const droppedFile = event.dataTransfer.files?.[0] || null
        handleSelectFile(droppedFile)
    }

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault()
        setSubmitting(true)
        setErrorState(null)

        try {
            const payload = new FormData()
            payload.append('sender_name', senderName.trim())
            payload.append('sender_email', senderEmail.trim())
            payload.append('contact_channel', contactChannel.trim())
            payload.append('project_type', projectType)
            payload.append('message', message.trim())
            payload.append('website', honeypot)

            if (attachment) {
                payload.append('attachment', attachment)
            }

            const response = await fetch('/api/inquiries', {
                method: 'POST',
                body: payload,
            })

            const result = (await response.json()) as {
                success?: boolean
                error?: string
                code?: string
            }

            if (!response.ok || !result.success) {
                setErrorState({
                    message:
                        result.error ||
                        (locale === 'en'
                            ? 'Unable to send your message right now.'
                            : 'ไม่สามารถส่งข้อความได้ในขณะนี้'),
                    allowMailtoFallback:
                        result.code === 'schema_missing' || response.status >= 500,
                })
                return
            }

            setSubmittedInfo({
                name: senderName.trim(),
                fileName: attachment?.name,
            })
            setSenderName('')
            setSenderEmail('')
            setContactChannel('')
            setMessage('')
            setAttachment(null)
            if (fileInputRef.current) fileInputRef.current.value = ''
        } catch {
            setErrorState({
                message:
                    locale === 'en'
                        ? 'Network error while sending. You can retry or send via email.'
                        : 'เกิดปัญหาการเชื่อมต่อขณะส่งข้อความ สามารถลองใหม่หรือส่งผ่านอีเมลแทนได้',
                allowMailtoFallback: true,
            })
        } finally {
            setSubmitting(false)
        }
    }

    const fallbackMailtoHref = profile?.email
        ? `mailto:${profile.email}?subject=${encodeURIComponent(
              `[Portfolio Inquiry] ${projectType} - ${senderName || 'New Contact'}`
          )}&body=${encodeURIComponent(
              `${message}\n\n---\nFrom: ${senderName}\nEmail: ${senderEmail}${
                  contactChannel ? `\nContact: ${contactChannel}` : ''
              }`
          )}`
        : ''

    return (
        <section id="contact" className="py-20 sm:py-28 relative overflow-hidden">
            <div aria-hidden="true" className="fx-section-beam absolute top-0 left-0 right-0" />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/3 right-0 w-72 h-72 bg-indigo-500/10 blur-[130px] rounded-full translate-x-1/2"
            />

            <div className="container relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.5 }}
                    className="section-header"
                >
                    <div className="section-label">{t('contact.label')}</div>
                    <h2 className="section-title">{t('contact.title')}</h2>
                    <p className="section-description">{t('contact.description')}</p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                    {/* Left Column: Download Center (Resume & Portfolio Files) */}
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.5 }}
                        className="lg:col-span-5 flex flex-col gap-5"
                    >
                        <SpotlightCard
                            className="glass-card p-6 sm:p-7"
                            spotlightColor="rgba(34, 211, 238, 0.14)"
                            borderGlowColor="rgba(34, 211, 238, 0.45)"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 flex items-center justify-center shrink-0">
                                    <DownloadIcon className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg font-bold text-white">
                                    {locale === 'en' ? 'Resume & Files' : 'ดาวน์โหลดเอกสาร'}
                                </h3>
                            </div>

                            <div className="space-y-3">
                                {/* Primary Uploaded Resume PDF (if uploaded in Admin) */}
                                {resumeUrl && (
                                    <div className="p-4 rounded-2xl bg-indigo-500/[0.1] border border-indigo-400/30 flex flex-col gap-3">
                                        <div className="flex items-start gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-200 flex items-center justify-center shrink-0">
                                                <FileTextIcon className="w-5 h-5" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold text-white">
                                                    {locale === 'en' ? 'Official Resume / CV' : 'ไฟล์ Resume / CV ฉบับเต็ม'}
                                                </p>
                                                <p className="text-xs text-slate-300 truncate mt-0.5">
                                                    {resumeFilename}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <a
                                                href={buildDownloadHref(resumeUrl, resumeFilename)}
                                                className="min-h-[40px] flex-1 px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all"
                                            >
                                                <DownloadIcon className="w-4 h-4" />
                                                <span>{t('hero.download_resume')}</span>
                                            </a>
                                            <a
                                                href={resumeUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/12 text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/12 inline-flex items-center justify-center gap-1.5 transition-colors"
                                            >
                                                <span>{locale === 'en' ? 'Preview' : 'เปิดดู'}</span>
                                                <ArrowUpRightIcon className="w-3.5 h-3.5" />
                                            </a>
                                        </div>
                                    </div>
                                )}

                                {/* Built-in Live A4 Printable Resume (always available!) */}
                                <div className="p-4 rounded-2xl bg-white/[0.035] border border-white/10 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/25 text-cyan-300 flex items-center justify-center shrink-0">
                                            <FileTextIcon className="w-5 h-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-white">
                                                {locale === 'en' ? 'A4 Resume (Save as PDF)' : 'Resume A4 (บันทึก PDF)'}
                                            </p>
                                            <p className="text-xs text-[var(--text-muted)]">
                                                {locale === 'en'
                                                    ? 'Always up-to-date · TH / EN'
                                                    : 'ซิงก์ข้อมูลล่าสุด · รองรับ TH/EN'}
                                            </p>
                                        </div>
                                    </div>
                                    <Link
                                        href="/resume"
                                        className="min-h-[38px] px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/15 border border-white/12 text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0 transition-colors"
                                    >
                                        <span>{locale === 'en' ? 'Open' : 'เปิดหน้า A4'}</span>
                                        <ArrowUpRightIcon className="w-3.5 h-3.5" />
                                    </Link>
                                </div>

                                {/* Additional Admin-Managed Documents */}
                                {extraDocuments.map((doc) => {
                                    const docTitle = getLocalizedText(locale, doc.title, doc.title_en, doc.file_name)
                                    return (
                                        <div
                                            key={doc.id}
                                            className="p-4 rounded-2xl bg-white/[0.035] border border-white/10 flex items-center justify-between gap-3"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/25 text-violet-300 flex items-center justify-center shrink-0">
                                                    <FileTextIcon className="w-5 h-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-white truncate">
                                                        {docTitle}
                                                    </p>
                                                    <p className="text-xs text-[var(--text-muted)] truncate">
                                                        {doc.file_name}
                                                        {doc.file_size ? ` · ${formatFileSize(doc.file_size)}` : ''}
                                                    </p>
                                                </div>
                                            </div>
                                            <a
                                                href={buildDownloadHref(doc.file_url, doc.file_name)}
                                                className="min-h-[38px] px-3.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/35 text-xs font-semibold text-indigo-200 hover:text-white inline-flex items-center gap-1.5 shrink-0 transition-colors"
                                            >
                                                <DownloadIcon className="w-3.5 h-3.5" />
                                                <span>{locale === 'en' ? 'Download' : 'ดาวน์โหลด'}</span>
                                            </a>
                                        </div>
                                    )
                                })}
                            </div>
                        </SpotlightCard>

                        {/* Direct Email Callout */}
                        {profile?.email && (
                            <div className="glass-card p-5 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/25 text-emerald-300 flex items-center justify-center shrink-0">
                                        <MailIcon className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-[var(--text-muted)]">
                                            {locale === 'en' ? 'Direct Email' : 'ส่งอีเมลโดยตรง'}
                                        </p>
                                        <a
                                            href={`mailto:${profile.email}`}
                                            className="text-sm font-semibold text-white hover:text-[var(--accent-tertiary)] transition-colors [overflow-wrap:anywhere]"
                                        >
                                            {profile.email}
                                        </a>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>

                    {/* Right Column: Interactive Message & File Submission Form */}
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.5, delay: 0.08 }}
                        className="lg:col-span-7"
                    >
                        <SpotlightCard
                            className="glass-card p-6 sm:p-8"
                            spotlightColor="rgba(99, 102, 241, 0.15)"
                            borderGlowColor="rgba(129, 140, 248, 0.48)"
                        >
                            {submittedInfo ? (
                                <div className="py-8 text-center space-y-4" role="status">
                                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center mx-auto">
                                        <CheckIcon className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white">
                                        {locale === 'en' ? 'Message Sent Successfully!' : 'ส่งข้อความเรียบร้อยแล้ว!'}
                                    </h3>
                                    <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                                        {locale === 'en'
                                            ? `Thank you, ${submittedInfo.name}. Your message${
                                                  submittedInfo.fileName ? ` and file (${submittedInfo.fileName})` : ''
                                              } have been received.`
                                            : `ขอบคุณคุณ ${submittedInfo.name} ระบบได้รับข้อความ${
                                                  submittedInfo.fileName ? ` และไฟล์แนบ (${submittedInfo.fileName})` : ''
                                              } เรียบร้อยแล้ว จะรีบติดต่อกลับโดยเร็วครับ`}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setSubmittedInfo(null)}
                                        className="admin-button admin-button-secondary text-sm mt-2"
                                    >
                                        {locale === 'en' ? 'Send another message' : 'ส่งข้อความเพิ่มเติม'}
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <h3 className="text-lg sm:text-xl font-bold text-white">
                                            {locale === 'en' ? 'Send Brief or File' : 'ส่งบรีฟงาน / แนบไฟล์'}
                                        </h3>
                                        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                                            {locale === 'en'
                                                ? 'Share scope, reference files, or JD — reply within 24h.'
                                                : 'ส่งรายละเอียดงาน ไฟล์อ้างอิง หรือ JD ได้ทันที'}
                                        </p>
                                    </div>

                                    {errorState && (
                                        <div
                                            role="alert"
                                            className="p-4 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-sm space-y-2.5"
                                        >
                                            <p>{errorState.message}</p>
                                            {errorState.allowMailtoFallback && fallbackMailtoHref && (
                                                <a
                                                    href={fallbackMailtoHref}
                                                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors"
                                                >
                                                    <MailIcon className="w-4 h-4" />
                                                    <span>
                                                        {locale === 'en'
                                                            ? 'Send via Email App instead'
                                                            : 'เปิดแอปอีเมลเพื่อส่งข้อความแทน'}
                                                    </span>
                                                </a>
                                            )}
                                        </div>
                                    )}

                                    {/* Honeypot field hidden from human users */}
                                    <div className="hidden" aria-hidden="true">
                                        <label htmlFor="contact-website">Website</label>
                                        <input
                                            id="contact-website"
                                            type="text"
                                            name="website"
                                            value={honeypot}
                                            onChange={(e) => setHoneypot(e.target.value)}
                                            tabIndex={-1}
                                            autoComplete="off"
                                        />
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="contact-name" className="admin-label">
                                                {locale === 'en' ? 'Your Name *' : 'ชื่อ-นามสกุล / บริษัท *'}
                                            </label>
                                            <input
                                                id="contact-name"
                                                type="text"
                                                required
                                                value={senderName}
                                                onChange={(e) => setSenderName(e.target.value)}
                                                className="admin-input"
                                                placeholder={locale === 'en' ? 'Jane Doe / Acme Co.' : 'คุณสมชาย / ชื่อบริษัท'}
                                                autoComplete="name"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="contact-email" className="admin-label">
                                                {locale === 'en' ? 'Email Address *' : 'อีเมลสำหรับตอบกลับ *'}
                                            </label>
                                            <input
                                                id="contact-email"
                                                type="email"
                                                required
                                                value={senderEmail}
                                                onChange={(e) => setSenderEmail(e.target.value)}
                                                className="admin-input"
                                                placeholder="name@company.com"
                                                autoComplete="email"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="contact-channel" className="admin-label">
                                                {locale === 'en' ? 'Phone or LINE ID (Optional)' : 'เบอร์โทร หรือ LINE ID (ไม่บังคับ)'}
                                            </label>
                                            <input
                                                id="contact-channel"
                                                type="text"
                                                value={contactChannel}
                                                onChange={(e) => setContactChannel(e.target.value)}
                                                className="admin-input"
                                                placeholder={locale === 'en' ? '+66 / @lineid' : '08x-xxx-xxxx หรือ @lineid'}
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="contact-type" className="admin-label">
                                                {locale === 'en' ? 'Topic / Project Type' : 'หัวข้อ / ประเภทงาน'}
                                            </label>
                                            <select
                                                id="contact-type"
                                                value={projectType}
                                                onChange={(e) => setProjectType(e.target.value)}
                                                className="admin-input"
                                            >
                                                {projectTypeOptions.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="contact-message" className="admin-label">
                                            {locale === 'en' ? 'Message / Project Details *' : 'รายละเอียดข้อความหรือบรีฟงาน *'}
                                        </label>
                                        <textarea
                                            id="contact-message"
                                            rows={4}
                                            required
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            className="admin-input resize-y"
                                            placeholder={
                                                locale === 'en'
                                                    ? 'Tell me about your project scope, timeline, or role...'
                                                    : 'เล่าเกี่ยวกับปัญหาที่ต้องการแก้ ขอบเขตระบบ ช่วงเวลา หรือตำแหน่งงานที่สนใจ...'
                                            }
                                        />
                                    </div>

                                    {/* Drag-and-Drop File Upload */}
                                    <div>
                                        <label htmlFor="contact-attachment" className="admin-label">
                                            {locale === 'en'
                                                ? 'Attachment (Optional · Max 10 MB)'
                                                : 'แนบไฟล์ (ไม่บังคับ · สูงสุด 10 MB)'}
                                        </label>

                                        <input
                                            ref={fileInputRef}
                                            id="contact-attachment"
                                            type="file"
                                            accept={ACCEPT_ATTR}
                                            className="hidden"
                                            onChange={(e) => handleSelectFile(e.target.files?.[0] || null)}
                                        />

                                        {attachment ? (
                                            <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-400/35 flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <PaperclipIcon className="w-4 h-4 text-indigo-300 shrink-0" />
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-white truncate">
                                                            {attachment.name}
                                                        </p>
                                                        <p className="text-xs text-[var(--text-muted)]">
                                                            {formatFileSize(attachment.size)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setAttachment(null)
                                                        if (fileInputRef.current) fileInputRef.current.value = ''
                                                    }}
                                                    aria-label={locale === 'en' ? 'Remove attachment' : 'ลบไฟล์แนบ'}
                                                    className="min-h-[36px] min-w-[36px] rounded-lg bg-white/10 hover:bg-red-500/20 text-slate-300 hover:text-red-300 flex items-center justify-center transition-colors cursor-pointer"
                                                >
                                                    <CloseIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div
                                                onDragOver={(e) => {
                                                    e.preventDefault()
                                                    setIsDragging(true)
                                                }}
                                                onDragLeave={() => setIsDragging(false)}
                                                onDrop={handleDrop}
                                                className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                                                    isDragging
                                                        ? 'border-indigo-400 bg-indigo-500/15'
                                                        : 'border-white/15 bg-white/[0.025] hover:border-white/25'
                                                }`}
                                            >
                                                <UploadIcon className="w-6 h-6 text-indigo-300 mx-auto mb-2" />
                                                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                                                    {locale === 'en'
                                                        ? 'Drag & drop your brief/file here, or '
                                                        : 'ลากไฟล์มาวางที่นี่ หรือ '}
                                                    <button
                                                        type="button"
                                                        onClick={() => fileInputRef.current?.click()}
                                                        className="text-[var(--accent-tertiary)] hover:text-white font-semibold underline underline-offset-4 cursor-pointer"
                                                    >
                                                        {locale === 'en' ? 'browse device' : 'เลือกไฟล์จากเครื่อง'}
                                                    </button>
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="fx-btn-shimmer relative overflow-hidden admin-button w-full py-3.5 text-sm sm:text-base"
                                    >
                                        {submitting ? (
                                            <>
                                                <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                                <span>{locale === 'en' ? 'Sending...' : 'กำลังส่งข้อความ...'}</span>
                                            </>
                                        ) : (
                                            <>
                                                <SendIcon className="w-4 h-4" />
                                                <span>{locale === 'en' ? 'Send Message' : 'ส่งข้อความ'}</span>
                                            </>
                                        )}
                                    </button>

                                    <p className="flex items-start gap-2 text-[11px] sm:text-xs text-[var(--text-muted)] leading-relaxed">
                                        <ShieldCheckIcon className="w-4 h-4 text-emerald-300/80 shrink-0 mt-0.5" />
                                        <span>
                                            {locale === 'en'
                                                ? 'Messages and attachments are stored privately for reply purposes only and automatically deleted after 12 months.'
                                                : 'ข้อความและไฟล์แนบจะถูกเก็บไว้ในพื้นที่ส่วนตัวเพื่อใช้ตอบกลับเท่านั้น และลบอัตโนมัติเมื่อครบ 12 เดือน'}
                                        </span>
                                    </p>
                                </form>
                            )}
                        </SpotlightCard>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
