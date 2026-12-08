'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { logAudit } from '@/lib/audit'
import { useLanguage } from '@/lib/context/language-context'
import { buildDownloadHref, formatFileSize } from '@/lib/format'
import {
    DownloadIcon,
    FileTextIcon,
    TrashIcon,
    UploadIcon,
    UserIcon,
} from '@/components/Icons'
import type { DownloadableDocument, Profile } from '@/lib/types'

interface ProfileFormProps {
    profile: Profile | null
    userEmail: string
}

interface StatusBanner {
    type: 'success' | 'error'
    text: string
}

const MAX_AVATAR_BYTES = 2 * 1024 * 1024 // 2 MB
const MAX_DOC_BYTES = 10 * 1024 * 1024 // 10 MB

export default function ProfileForm({ profile, userEmail }: ProfileFormProps) {
    const { t, locale } = useLanguage()
    const [saving, setSaving] = useState(false)
    const [uploadingAvatar, setUploadingAvatar] = useState(false)
    const [uploadingResume, setUploadingResume] = useState(false)
    const [uploadingDoc, setUploadingDoc] = useState(false)
    const [status, setStatus] = useState<StatusBanner | null>(null)
    const [avatarPreview, setAvatarPreview] = useState(profile?.avatar_url || '')
    const [resumeUrl, setResumeUrl] = useState(profile?.social_links?.resume_url || '')
    const [resumeFilename, setResumeFilename] = useState(
        profile?.social_links?.resume_filename || ''
    )
    const [documents, setDocuments] = useState<DownloadableDocument[]>(
        profile?.social_links?.documents || []
    )
    const [newDocTitle, setNewDocTitle] = useState('')
    const [newDocTitleEn, setNewDocTitleEn] = useState('')
    const router = useRouter()

    const [formData, setFormData] = useState({
        full_name: profile?.full_name || '',
        full_name_en: profile?.full_name_en || '',
        headline: profile?.headline || '',
        headline_en: profile?.headline_en || '',
        tagline: profile?.tagline || '',
        tagline_en: profile?.tagline_en || '',
        introduction: profile?.introduction || '',
        introduction_en: profile?.introduction_en || '',
        philosophy: profile?.philosophy || '',
        philosophy_en: profile?.philosophy_en || '',
        email: profile?.email || '',
        github: profile?.social_links?.github || '',
        linkedin: profile?.social_links?.linkedin || '',
        line: profile?.social_links?.line || '',
        phone: profile?.social_links?.phone || '',
        age: profile?.social_links?.age || '',
    })

    const isUploading = uploadingAvatar || uploadingResume || uploadingDoc

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return

        if (!file.type.startsWith('image/')) {
            setStatus({
                type: 'error',
                text: locale === 'en' ? 'Please select an image file.' : 'กรุณาเลือกไฟล์รูปภาพเท่านั้น',
            })
            return
        }

        if (file.size > MAX_AVATAR_BYTES) {
            setStatus({
                type: 'error',
                text: locale === 'en' ? 'Image size must not exceed 2 MB.' : 'ขนาดรูปภาพต้องไม่เกิน 2 MB',
            })
            return
        }

        setUploadingAvatar(true)
        setStatus(null)
        try {
            const supabase = createClient()
            const fileExt = file.name.split('.').pop() || 'png'
            const fileName = `avatar-${Date.now()}.${fileExt}`

            const { error: uploadError } = await supabase.storage
                .from('portfolio')
                .upload(fileName, file, { upsert: true })

            if (uploadError) throw new Error(uploadError.message)

            const {
                data: { publicUrl },
            } = supabase.storage.from('portfolio').getPublicUrl(fileName)

            setAvatarPreview(publicUrl)
            setStatus({
                type: 'success',
                text:
                    locale === 'en'
                        ? 'Avatar uploaded. Click Save Changes to persist.'
                        : 'อัปโหลดรูปโปรไฟล์แล้ว กดบันทึกการเปลี่ยนแปลงเพื่อยืนยัน',
            })
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            setStatus({
                type: 'error',
                text: `${t('admin.error')}${msg ? `: ${msg}` : ''}`,
            })
        } finally {
            setUploadingAvatar(false)
            e.target.value = ''
        }
    }

    async function handleResumeUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.size > MAX_DOC_BYTES) {
            setStatus({
                type: 'error',
                text: locale === 'en' ? 'Resume file must not exceed 10 MB.' : 'ขนาดไฟล์ Resume ต้องไม่เกิน 10 MB',
            })
            return
        }

        setUploadingResume(true)
        setStatus(null)
        try {
            const supabase = createClient()
            const fileExt = file.name.split('.').pop()?.toLowerCase() || 'pdf'
            const storagePath = `documents/resume-${Date.now()}.${fileExt}`

            const { error: uploadError } = await supabase.storage
                .from('portfolio')
                .upload(storagePath, file, { upsert: true })

            if (uploadError) throw new Error(uploadError.message)

            const {
                data: { publicUrl },
            } = supabase.storage.from('portfolio').getPublicUrl(storagePath)

            setResumeUrl(publicUrl)
            setResumeFilename(file.name)
            setStatus({
                type: 'success',
                text:
                    locale === 'en'
                        ? 'Resume uploaded. Click Save Changes to publish it.'
                        : 'อัปโหลดไฟล์ Resume แล้ว กดบันทึกการเปลี่ยนแปลงเพื่อเผยแพร่บนหน้าเว็บ',
            })
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            setStatus({
                type: 'error',
                text: `${t('admin.error')}${msg ? `: ${msg}` : ''}`,
            })
        } finally {
            setUploadingResume(false)
            e.target.value = ''
        }
    }

    async function handleExtraDocumentUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.size > MAX_DOC_BYTES) {
            setStatus({
                type: 'error',
                text: locale === 'en' ? 'Document size must not exceed 10 MB.' : 'ขนาดเอกสารต้องไม่เกิน 10 MB',
            })
            return
        }

        setUploadingDoc(true)
        setStatus(null)
        try {
            const supabase = createClient()
            const fileExt = file.name.split('.').pop()?.toLowerCase() || 'pdf'
            const storagePath = `documents/doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${fileExt}`

            const { error: uploadError } = await supabase.storage
                .from('portfolio')
                .upload(storagePath, file, { upsert: true })

            if (uploadError) throw new Error(uploadError.message)

            const {
                data: { publicUrl },
            } = supabase.storage.from('portfolio').getPublicUrl(storagePath)

            const baseLabel = file.name.replace(/\.[^/.]+$/, '')
            const nextDoc: DownloadableDocument = {
                id: `doc-${Date.now()}`,
                title: newDocTitle.trim() || baseLabel,
                title_en: newDocTitleEn.trim() || newDocTitle.trim() || baseLabel,
                file_url: publicUrl,
                file_name: file.name,
                file_size: file.size,
                category: 'portfolio',
            }

            setDocuments((prev) => [...prev, nextDoc])
            setNewDocTitle('')
            setNewDocTitleEn('')
            setStatus({
                type: 'success',
                text:
                    locale === 'en'
                        ? 'Document added. Click Save Changes to publish it.'
                        : 'เพิ่มเอกสารแล้ว กดบันทึกการเปลี่ยนแปลงเพื่อเผยแพร่',
            })
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            setStatus({
                type: 'error',
                text: `${t('admin.error')}${msg ? `: ${msg}` : ''}`,
            })
        } finally {
            setUploadingDoc(false)
            e.target.value = ''
        }
    }

    function removeDocument(docId: string) {
        setDocuments((prev) => prev.filter((doc) => doc.id !== docId))
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSaving(true)
        setStatus(null)

        try {
            const supabase = createClient()

            const profileData = {
                full_name: formData.full_name,
                full_name_en: formData.full_name_en,
                headline: formData.headline,
                headline_en: formData.headline_en,
                tagline: formData.tagline,
                tagline_en: formData.tagline_en,
                introduction: formData.introduction,
                introduction_en: formData.introduction_en,
                philosophy: formData.philosophy,
                philosophy_en: formData.philosophy_en,
                avatar_url: avatarPreview || null,
                email: formData.email || null,
                social_links: {
                    github: formData.github,
                    linkedin: formData.linkedin,
                    line: formData.line,
                    phone: formData.phone,
                    age: formData.age,
                    resume_url: resumeUrl || undefined,
                    resume_filename: resumeFilename || undefined,
                    documents,
                },
            }

            if (profile?.id) {
                const { error } = await supabase
                    .from('portfolio_profile')
                    .update(profileData)
                    .eq('id', profile.id)
                if (error) throw error

                await logAudit({
                    action: 'UPDATE',
                    tableName: 'portfolio_profile',
                    recordId: profile.id,
                    oldData: profile as unknown as Record<string, unknown>,
                    newData: profileData,
                    userEmail,
                })
            } else {
                const { data: newProfile, error } = await supabase
                    .from('portfolio_profile')
                    .insert([profileData])
                    .select()
                    .single()
                if (error) throw error

                await logAudit({
                    action: 'INSERT',
                    tableName: 'portfolio_profile',
                    recordId: newProfile?.id,
                    newData: profileData,
                    userEmail,
                })
            }

            setStatus({ type: 'success', text: t('admin.success') })
            router.refresh()
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            setStatus({
                type: 'error',
                text: `${t('admin.error')}${msg ? `: ${msg}` : ''}`,
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-white">{t('admin.profile.title')}</h2>
                <button
                    type="submit"
                    disabled={saving || isUploading}
                    className="admin-button text-sm"
                >
                    {saving ? t('admin.loading') : t('admin.save')}
                </button>
            </div>

            {status && (
                <div
                    role={status.type === 'error' ? 'alert' : 'status'}
                    className={`p-4 rounded-xl text-sm font-semibold border ${
                        status.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300'
                            : 'bg-red-500/10 border-red-400/30 text-red-300'
                    }`}
                >
                    {status.text}
                </div>
            )}

            {/* Avatar Upload */}
            <div className="p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
                <label className="admin-label" htmlFor="avatar-upload">
                    {locale === 'en' ? 'Profile Avatar' : 'รูปโปรไฟล์'}
                </label>
                <div className="flex flex-wrap items-center gap-5">
                    <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-white/15 bg-white/[0.04] shrink-0">
                        {avatarPreview ? (
                            <Image src={avatarPreview} alt="Avatar preview" fill className="object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
                                <UserIcon className="w-10 h-10" />
                            </div>
                        )}
                    </div>
                    <div className="flex flex-col gap-2">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                            className="hidden"
                            id="avatar-upload"
                            disabled={uploadingAvatar}
                        />
                        <div className="flex flex-wrap items-center gap-2">
                            <label
                                htmlFor="avatar-upload"
                                className="admin-button admin-button-secondary cursor-pointer text-sm"
                            >
                                {uploadingAvatar
                                    ? locale === 'en' ? 'Uploading...' : 'กำลังอัปโหลด...'
                                    : locale === 'en' ? 'Choose Image' : 'เลือกรูปภาพ'}
                            </label>
                            {avatarPreview && (
                                <button
                                    type="button"
                                    onClick={() => setAvatarPreview('')}
                                    className="min-h-[44px] px-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 text-xs font-semibold transition-colors cursor-pointer"
                                >
                                    {locale === 'en' ? 'Remove' : 'ลบรูป'}
                                </button>
                            )}
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">
                            {locale === 'en' ? 'PNG, JPG, WebP up to 2 MB' : 'รองรับ PNG, JPG, WebP ขนาดไม่เกิน 2 MB'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Resume & Downloadable Files Manager */}
            <div className="p-6 bg-white/[0.03] border border-white/10 rounded-2xl space-y-6">
                <h3 className="admin-section-header text-cyan-300">
                    {locale === 'en' ? 'Resume & Downloadable Documents' : 'ไฟล์ Resume และเอกสารสำหรับให้ดาวน์โหลด'}
                </h3>

                {/* Official Resume PDF */}
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 flex items-center justify-center shrink-0">
                            <FileTextIcon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-bold text-white">
                                {locale === 'en' ? 'Official Resume / CV File' : 'ไฟล์ Resume / CV หลัก'}
                            </p>
                            <p className="text-xs text-[var(--text-muted)] truncate">
                                {resumeUrl
                                    ? resumeFilename || 'Resume.pdf'
                                    : locale === 'en'
                                      ? 'No PDF uploaded yet (visitors can still use the live /resume A4 page)'
                                      : 'ยังไม่ได้อัปโหลดไฟล์ PDF (ผู้ชมยังสามารถพิมพ์/บันทึก PDF จากหน้า /resume ได้)'}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            id="resume-file-upload"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            disabled={uploadingResume}
                            onChange={handleResumeUpload}
                        />
                        <label
                            htmlFor="resume-file-upload"
                            className="admin-button admin-button-secondary cursor-pointer text-xs"
                        >
                            <UploadIcon className="w-4 h-4" />
                            <span>
                                {uploadingResume
                                    ? locale === 'en' ? 'Uploading...' : 'กำลังอัปโหลด...'
                                    : resumeUrl
                                      ? locale === 'en' ? 'Replace Resume' : 'เปลี่ยนไฟล์ Resume'
                                      : locale === 'en' ? 'Upload Resume (PDF)' : 'อัปโหลด Resume (PDF)'}
                            </span>
                        </label>
                        {resumeUrl && (
                            <>
                                <a
                                    href={buildDownloadHref(resumeUrl, resumeFilename || 'Resume.pdf')}
                                    className="min-h-[42px] px-3.5 rounded-xl bg-indigo-500/20 border border-indigo-400/35 text-indigo-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                >
                                    <DownloadIcon className="w-4 h-4" />
                                    <span>{locale === 'en' ? 'Test' : 'ทดสอบโหลด'}</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setResumeUrl('')
                                        setResumeFilename('')
                                    }}
                                    className="min-h-[42px] px-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 text-xs font-semibold cursor-pointer"
                                >
                                    {locale === 'en' ? 'Remove' : 'ลบออก'}
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Extra Downloadable Documents */}
                <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        {locale === 'en'
                            ? 'Additional Downloads (Portfolio Deck, Company Profile, Certificates)'
                            : 'เอกสารเพิ่มเติม (Portfolio Deck, โปรไฟล์บริษัท, ใบรับรอง)'}
                    </p>

                    <div className="grid sm:grid-cols-3 gap-3 items-end">
                        <div>
                            <label htmlFor="new-doc-title-th" className="admin-label">
                                {locale === 'en' ? 'Document Title (TH)' : 'ชื่อเอกสาร (TH)'}
                            </label>
                            <input
                                id="new-doc-title-th"
                                type="text"
                                value={newDocTitle}
                                onChange={(e) => setNewDocTitle(e.target.value)}
                                className="admin-input"
                                placeholder="เช่น Company Profile / Portfolio PDF"
                            />
                        </div>
                        <div>
                            <label htmlFor="new-doc-title-en" className="admin-label">
                                {locale === 'en' ? 'Document Title (EN)' : 'ชื่อเอกสาร (EN)'}
                            </label>
                            <input
                                id="new-doc-title-en"
                                type="text"
                                value={newDocTitleEn}
                                onChange={(e) => setNewDocTitleEn(e.target.value)}
                                className="admin-input"
                                placeholder="e.g., Portfolio Deck 2026"
                            />
                        </div>
                        <div>
                            <input
                                id="extra-doc-upload"
                                type="file"
                                accept=".pdf,.doc,.docx,.ppt,.pptx,.xlsx,.zip,.png,.jpg,.jpeg"
                                className="hidden"
                                disabled={uploadingDoc}
                                onChange={handleExtraDocumentUpload}
                            />
                            <label
                                htmlFor="extra-doc-upload"
                                className="admin-button admin-button-secondary w-full cursor-pointer text-xs"
                            >
                                <UploadIcon className="w-4 h-4" />
                                <span>
                                    {uploadingDoc
                                        ? locale === 'en' ? 'Uploading...' : 'กำลังอัปโหลด...'
                                        : locale === 'en' ? 'Upload & Add File' : 'อัปโหลดและเพิ่มไฟล์'}
                                </span>
                            </label>
                        </div>
                    </div>

                    {documents.length > 0 && (
                        <div className="space-y-2 pt-2">
                            {documents.map((doc) => (
                                <div
                                    key={doc.id}
                                    className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-3"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <FileTextIcon className="w-4 h-4 text-violet-300 shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-white truncate">
                                                {doc.title}
                                                {doc.title_en && doc.title_en !== doc.title
                                                    ? ` / ${doc.title_en}`
                                                    : ''}
                                            </p>
                                            <p className="text-xs text-[var(--text-muted)] truncate">
                                                {doc.file_name}
                                                {doc.file_size ? ` · ${formatFileSize(doc.file_size)}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <a
                                            href={buildDownloadHref(doc.file_url, doc.file_name)}
                                            className="min-h-[36px] px-3 rounded-lg bg-white/[0.06] hover:bg-white/12 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
                                        >
                                            <DownloadIcon className="w-3.5 h-3.5" />
                                            <span>{locale === 'en' ? 'Download' : 'โหลด'}</span>
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => removeDocument(doc.id)}
                                            aria-label={locale === 'en' ? 'Remove document' : 'ลบเอกสาร'}
                                            className="min-h-[36px] min-w-[36px] rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 flex items-center justify-center cursor-pointer"
                                        >
                                            <TrashIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Name */}
            <div className="grid md:grid-cols-2 gap-6 p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
                <div className="space-y-4">
                    <h3 className="admin-section-header text-indigo-300">{t('admin.content.thai')}</h3>
                    <div className="admin-grid-item">
                        <label htmlFor="profile-full-name" className="admin-label">
                            ชื่อ-นามสกุล (TH)
                        </label>
                        <input
                            id="profile-full-name"
                            type="text"
                            name="full_name"
                            value={formData.full_name}
                            onChange={handleChange}
                            className="admin-input"
                            placeholder="สมชาย ใจดี"
                        />
                    </div>
                </div>
                <div className="space-y-4">
                    <h3 className="admin-section-header text-violet-300">{t('admin.content.english')}</h3>
                    <div className="admin-grid-item">
                        <label htmlFor="profile-full-name-en" className="admin-label">
                            Full Name (EN)
                        </label>
                        <input
                            id="profile-full-name-en"
                            type="text"
                            name="full_name_en"
                            value={formData.full_name_en}
                            onChange={handleChange}
                            className="admin-input"
                            placeholder="Somchai Jaidee"
                        />
                    </div>
                </div>
            </div>

            {/* Contact & Personal Details */}
            <div className="grid md:grid-cols-3 gap-5 p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
                <div className="admin-grid-item">
                    <label htmlFor="profile-email" className="admin-label">
                        Email Address
                    </label>
                    <input
                        id="profile-email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="admin-input"
                        placeholder="your.email@example.com"
                    />
                </div>
                <div className="admin-grid-item">
                    <label htmlFor="profile-phone" className="admin-label">
                        {locale === 'en' ? 'Phone Number' : 'เบอร์ติดต่อ'}
                    </label>
                    <input
                        id="profile-phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="admin-input"
                        placeholder="+66 99-123-4567"
                    />
                </div>
                <div className="admin-grid-item">
                    <label htmlFor="profile-age" className="admin-label">
                        {locale === 'en' ? 'Age' : 'อายุ'}
                    </label>
                    <input
                        id="profile-age"
                        type="text"
                        name="age"
                        value={formData.age}
                        onChange={handleChange}
                        className="admin-input"
                        placeholder="28"
                    />
                </div>
            </div>

            {/* Headline & Tagline */}
            <div className="grid md:grid-cols-2 gap-6 p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
                <div className="space-y-5">
                    <h3 className="admin-section-header text-indigo-300">{t('admin.lang.thai')}</h3>
                    <div className="admin-grid-item">
                        <label htmlFor="profile-headline" className="admin-label">
                            Headline (TH)
                        </label>
                        <input
                            id="profile-headline"
                            type="text"
                            name="headline"
                            value={formData.headline}
                            onChange={handleChange}
                            className="admin-input"
                            placeholder="พัฒนา Web App, Dashboard และ AI Automation"
                        />
                    </div>
                    <div className="admin-grid-item">
                        <label htmlFor="profile-tagline" className="admin-label">
                            Tagline (TH)
                        </label>
                        <input
                            id="profile-tagline"
                            type="text"
                            name="tagline"
                            value={formData.tagline}
                            onChange={handleChange}
                            className="admin-input"
                            placeholder="เปลี่ยน workflow ที่ซับซ้อนให้เป็นระบบที่ขยายต่อได้..."
                        />
                    </div>
                </div>
                <div className="space-y-5">
                    <h3 className="admin-section-header text-violet-300">{t('admin.lang.english')}</h3>
                    <div className="admin-grid-item">
                        <label htmlFor="profile-headline-en" className="admin-label">
                            Headline (EN)
                        </label>
                        <input
                            id="profile-headline-en"
                            type="text"
                            name="headline_en"
                            value={formData.headline_en}
                            onChange={handleChange}
                            className="admin-input"
                            placeholder="Building Web Apps, Dashboards, and AI Automation"
                        />
                    </div>
                    <div className="admin-grid-item">
                        <label htmlFor="profile-tagline-en" className="admin-label">
                            Tagline (EN)
                        </label>
                        <input
                            id="profile-tagline-en"
                            type="text"
                            name="tagline_en"
                            value={formData.tagline_en}
                            onChange={handleChange}
                            className="admin-input"
                            placeholder="Turning complex workflows into scalable systems..."
                        />
                    </div>
                </div>
            </div>

            {/* Introduction */}
            <div className="grid md:grid-cols-2 gap-6 p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
                <div className="admin-grid-item">
                    <label htmlFor="profile-intro" className="admin-label">
                        {t('nav.about')} (TH)
                    </label>
                    <textarea
                        id="profile-intro"
                        name="introduction"
                        value={formData.introduction}
                        onChange={handleChange}
                        rows={7}
                        className="admin-input resize-y"
                        placeholder="แนะนำตัวและประสบการณ์..."
                    />
                </div>
                <div className="admin-grid-item">
                    <label htmlFor="profile-intro-en" className="admin-label">
                        Introduction (EN)
                    </label>
                    <textarea
                        id="profile-intro-en"
                        name="introduction_en"
                        value={formData.introduction_en}
                        onChange={handleChange}
                        rows={7}
                        className="admin-input resize-y"
                        placeholder="Short bio and experience..."
                    />
                </div>
            </div>

            {/* Philosophy */}
            <div className="grid md:grid-cols-2 gap-6 p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
                <div className="admin-grid-item">
                    <label htmlFor="profile-philosophy" className="admin-label">
                        Philosophy (TH)
                    </label>
                    <textarea
                        id="profile-philosophy"
                        name="philosophy"
                        value={formData.philosophy}
                        onChange={handleChange}
                        rows={5}
                        className="admin-input resize-y"
                        placeholder="แนวคิดในการพัฒนาระบบ..."
                    />
                </div>
                <div className="admin-grid-item">
                    <label htmlFor="profile-philosophy-en" className="admin-label">
                        Philosophy (EN)
                    </label>
                    <textarea
                        id="profile-philosophy-en"
                        name="philosophy_en"
                        value={formData.philosophy_en}
                        onChange={handleChange}
                        rows={5}
                        className="admin-input resize-y"
                        placeholder="Engineering philosophy..."
                    />
                </div>
            </div>

            {/* Social Links */}
            <div className="p-6 bg-white/[0.03] border border-white/10 rounded-2xl space-y-4">
                <h3 className="admin-section-header text-cyan-300">
                    {locale === 'en' ? 'Social Connections' : 'ลิงก์ช่องทางติดต่อ'}
                </h3>
                <div className="grid md:grid-cols-3 gap-5">
                    <div className="admin-grid-item">
                        <label htmlFor="profile-github" className="admin-label">
                            GitHub URL
                        </label>
                        <input
                            id="profile-github"
                            type="url"
                            name="github"
                            value={formData.github}
                            onChange={handleChange}
                            className="admin-input"
                            placeholder="https://github.com/..."
                        />
                    </div>
                    <div className="admin-grid-item">
                        <label htmlFor="profile-linkedin" className="admin-label">
                            LinkedIn URL
                        </label>
                        <input
                            id="profile-linkedin"
                            type="url"
                            name="linkedin"
                            value={formData.linkedin}
                            onChange={handleChange}
                            className="admin-input"
                            placeholder="https://linkedin.com/in/..."
                        />
                    </div>
                    <div className="admin-grid-item">
                        <label htmlFor="profile-line" className="admin-label">
                            LINE ID / URL
                        </label>
                        <input
                            id="profile-line"
                            type="text"
                            name="line"
                            value={formData.line}
                            onChange={handleChange}
                            className="admin-input"
                            placeholder="@yourlineid"
                        />
                    </div>
                </div>
            </div>

            {/* Bottom Submit */}
            <div className="flex justify-end pt-2">
                <button
                    type="submit"
                    disabled={saving || isUploading}
                    className="admin-button min-w-[200px]"
                >
                    {saving ? t('admin.loading') : t('admin.save')}
                </button>
            </div>
        </form>
    )
}
