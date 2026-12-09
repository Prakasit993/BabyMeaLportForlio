'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { saveProfileAction } from '@/lib/admin-actions'
import { uploadAdminFile } from '@/lib/admin-upload'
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

type ProfileSection = 'basic' | 'contact' | 'files'
type EditLang = 'th' | 'en'

export default function ProfileForm({ profile }: ProfileFormProps) {
    const { t, locale } = useLanguage()
    const [activeSection, setActiveSection] = useState<ProfileSection>('basic')
    const [editLang, setEditLang] = useState<EditLang>('th')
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
    const fileCount = documents.length + (resumeUrl ? 1 : 0)

    const sections: Array<{ id: ProfileSection; label: string }> = [
        { id: 'basic', label: locale === 'en' ? 'Profile' : 'ข้อมูลหลัก' },
        { id: 'contact', label: locale === 'en' ? 'Contact' : 'ติดต่อ' },
        {
            id: 'files',
            label: locale === 'en' ? `Files (${fileCount})` : `ไฟล์ (${fileCount})`,
        },
    ]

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
            const { publicUrl } = await uploadAdminFile(file, 'avatar')

            setAvatarPreview(publicUrl)
            setStatus({
                type: 'success',
                text:
                    locale === 'en'
                        ? 'Avatar uploaded. Click Save to persist.'
                        : 'อัปโหลดรูปโปรไฟล์แล้ว กดบันทึกเพื่อยืนยัน',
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
            const { publicUrl, fileName } = await uploadAdminFile(file, 'resume')

            setResumeUrl(publicUrl)
            setResumeFilename(fileName)
            setStatus({
                type: 'success',
                text:
                    locale === 'en'
                        ? 'Resume uploaded. Click Save to publish it.'
                        : 'อัปโหลดไฟล์ Resume แล้ว กดบันทึกเพื่อเผยแพร่บนหน้าเว็บ',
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
            const { publicUrl, fileName, fileSize } = await uploadAdminFile(file, 'document')

            const baseLabel = fileName.replace(/\.[^/.]+$/, '')
            const nextDoc: DownloadableDocument = {
                id: `doc-${Date.now()}`,
                title: newDocTitle.trim() || baseLabel,
                title_en: newDocTitleEn.trim() || newDocTitle.trim() || baseLabel,
                file_url: publicUrl,
                file_name: fileName,
                file_size: fileSize,
                category: 'portfolio',
            }

            setDocuments((prev) => [...prev, nextDoc])
            setNewDocTitle('')
            setNewDocTitleEn('')
            setStatus({
                type: 'success',
                text:
                    locale === 'en'
                        ? 'Document added. Click Save to publish it.'
                        : 'เพิ่มเอกสารแล้ว กดบันทึกเพื่อเผยแพร่',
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

            const result = await saveProfileAction({
                profileId: profile?.id,
                oldData: profile ? (profile as unknown as Record<string, unknown>) : null,
                profileData,
            })

            if (!result.ok) throw new Error(result.error || 'Save failed')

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
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Compact Toolbar: Sub-tabs + TH/EN Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
                <div
                    role="tablist"
                    aria-label={locale === 'en' ? 'Profile sections' : 'หมวดข้อมูลโปรไฟล์'}
                    className="inline-flex p-1 rounded-xl bg-white/[0.04] border border-white/10 gap-1"
                >
                    {sections.map((sec) => {
                        const active = activeSection === sec.id
                        return (
                            <button
                                key={sec.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setActiveSection(sec.id)}
                                className={`min-h-[34px] px-3.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                    active
                                        ? 'bg-indigo-500/25 border border-indigo-400/40 text-white shadow-sm'
                                        : 'border border-transparent text-[var(--text-secondary)] hover:text-white'
                                }`}
                            >
                                {sec.label}
                            </button>
                        )
                    })}
                </div>

                {activeSection === 'basic' && (
                    <div
                        role="group"
                        aria-label={locale === 'en' ? 'Edit language' : 'ภาษาที่แก้ไข'}
                        className="inline-flex p-1 rounded-xl bg-white/[0.04] border border-white/10 gap-1"
                    >
                        {(['th', 'en'] as const).map((langKey) => (
                            <button
                                key={langKey}
                                type="button"
                                aria-pressed={editLang === langKey}
                                onClick={() => setEditLang(langKey)}
                                className={`min-h-[30px] px-3 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                                    editLang === langKey
                                        ? 'bg-[var(--accent-primary)] text-white'
                                        : 'text-[var(--text-muted)] hover:text-white'
                                }`}
                            >
                                {langKey}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {status && (
                <div
                    role={status.type === 'error' ? 'alert' : 'status'}
                    className={`px-4 py-3 rounded-xl text-xs font-semibold border ${
                        status.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300'
                            : 'bg-red-500/10 border-red-400/30 text-red-300'
                    }`}
                >
                    {status.text}
                </div>
            )}

            {/* Tab 1: Basic Info + Avatar (Single language at a time) */}
            {activeSection === 'basic' && (
                <div className="space-y-5">
                    {/* Compact Avatar Bar */}
                    <div className="p-4 bg-white/[0.025] border border-white/10 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="relative w-16 h-16 rounded-full overflow-hidden border border-white/20 bg-white/[0.04] shrink-0">
                                {avatarPreview ? (
                                    <Image src={avatarPreview} alt="Avatar preview" fill className="object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
                                        <UserIcon className="w-7 h-7" />
                                    </div>
                                )}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-white">
                                    {locale === 'en' ? 'Avatar' : 'รูปโปรไฟล์'}
                                </p>
                                <p className="text-[11px] text-[var(--text-muted)]">PNG / JPG / WebP ≤ 2 MB</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarUpload}
                                className="hidden"
                                id="avatar-upload"
                                disabled={uploadingAvatar}
                            />
                            <label
                                htmlFor="avatar-upload"
                                className="admin-button admin-button-secondary cursor-pointer text-xs"
                            >
                                {uploadingAvatar
                                    ? locale === 'en' ? 'Uploading...' : 'กำลังอัปโหลด...'
                                    : locale === 'en' ? 'Change' : 'เปลี่ยนรูป'}
                            </label>
                            {avatarPreview && (
                                <button
                                    type="button"
                                    onClick={() => setAvatarPreview('')}
                                    className="min-h-[40px] px-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 text-xs font-semibold transition-colors cursor-pointer"
                                >
                                    {locale === 'en' ? 'Remove' : 'ลบ'}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Single-Language Form Fields */}
                    {editLang === 'th' ? (
                        <div className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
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
                                        placeholder="ประกาศิต กางถิ่น"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="profile-headline" className="admin-label">
                                        หัวข้อหลัก (Headline TH)
                                    </label>
                                    <input
                                        id="profile-headline"
                                        type="text"
                                        name="headline"
                                        value={formData.headline}
                                        onChange={handleChange}
                                        className="admin-input"
                                        placeholder="พัฒนาระบบข้อมูล และการตลาด"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="profile-tagline" className="admin-label">
                                    คำโปรย (Tagline TH)
                                </label>
                                <input
                                    id="profile-tagline"
                                    type="text"
                                    name="tagline"
                                    value={formData.tagline}
                                    onChange={handleChange}
                                    className="admin-input"
                                    placeholder="เชื่อมต่อและพัฒนาระบบธุรกิจด้วยเทคโนโลยีอัตโนมัติ"
                                />
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="profile-intro" className="admin-label">
                                        แนะนำตัว (TH)
                                    </label>
                                    <textarea
                                        id="profile-intro"
                                        name="introduction"
                                        value={formData.introduction}
                                        onChange={handleChange}
                                        rows={5}
                                        className="admin-input resize-y"
                                        placeholder="แนะนำตัวและประสบการณ์..."
                                    />
                                </div>
                                <div>
                                    <label htmlFor="profile-philosophy" className="admin-label">
                                        แนวคิดการทำงาน (TH)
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
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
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
                                        placeholder="Prakasit Kangthin"
                                    />
                                </div>
                                <div>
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
                                        placeholder="IT Operations, Web & Marketing Data"
                                    />
                                </div>
                            </div>

                            <div>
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
                                    placeholder="Connecting business workflows through automation..."
                                />
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="profile-intro-en" className="admin-label">
                                        Introduction (EN)
                                    </label>
                                    <textarea
                                        id="profile-intro-en"
                                        name="introduction_en"
                                        value={formData.introduction_en}
                                        onChange={handleChange}
                                        rows={5}
                                        className="admin-input resize-y"
                                        placeholder="Short bio and experience..."
                                    />
                                </div>
                                <div>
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
                        </div>
                    )}
                </div>
            )}

            {/* Tab 2: Contact & Social Links */}
            {activeSection === 'contact' && (
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="profile-email" className="admin-label">
                            Email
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
                    <div>
                        <label htmlFor="profile-phone" className="admin-label">
                            {locale === 'en' ? 'Phone' : 'เบอร์โทร'}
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
                    <div>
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
                    <div>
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
                    <div>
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
                    <div>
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
                </div>
            )}

            {/* Tab 3: Resume PDF & Downloadable Documents */}
            {activeSection === 'files' && (
                <div className="space-y-5">
                    {/* Resume PDF */}
                    <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 flex items-center justify-center shrink-0">
                                <FileTextIcon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-white">Resume / CV (PDF)</p>
                                <p className="text-xs text-[var(--text-muted)] truncate">
                                    {resumeUrl
                                        ? resumeFilename || 'Resume.pdf'
                                        : locale === 'en' ? 'No PDF uploaded' : 'ยังไม่มีไฟล์ PDF'}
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
                                <UploadIcon className="w-3.5 h-3.5" />
                                <span>
                                    {uploadingResume
                                        ? locale === 'en' ? 'Uploading...' : 'กำลังอัปโหลด...'
                                        : locale === 'en' ? 'Upload' : 'อัปโหลด'}
                                </span>
                            </label>
                            {resumeUrl && (
                                <>
                                    <a
                                        href={buildDownloadHref(resumeUrl, resumeFilename || 'Resume.pdf')}
                                        className="min-h-[40px] px-3 rounded-xl bg-indigo-500/20 border border-indigo-400/35 text-indigo-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5"
                                    >
                                        <DownloadIcon className="w-3.5 h-3.5" />
                                        <span>{locale === 'en' ? 'Download' : 'โหลด'}</span>
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setResumeUrl('')
                                            setResumeFilename('')
                                        }}
                                        className="min-h-[40px] px-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 text-xs font-semibold cursor-pointer"
                                    >
                                        {locale === 'en' ? 'Delete' : 'ลบ'}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Extra Documents */}
                    <div className="p-4 rounded-xl bg-white/[0.025] border border-white/10 space-y-4">
                        <p className="text-xs font-bold text-slate-300">
                            {locale === 'en' ? 'Additional Files' : 'เอกสารเพิ่มเติม'}
                        </p>

                        <div className="grid sm:grid-cols-3 gap-3 items-end">
                            <div>
                                <label htmlFor="new-doc-title-th" className="admin-label">
                                    {locale === 'en' ? 'Title (TH)' : 'ชื่อไฟล์ (TH)'}
                                </label>
                                <input
                                    id="new-doc-title-th"
                                    type="text"
                                    value={newDocTitle}
                                    onChange={(e) => setNewDocTitle(e.target.value)}
                                    className="admin-input"
                                    placeholder="Portfolio Deck"
                                />
                            </div>
                            <div>
                                <label htmlFor="new-doc-title-en" className="admin-label">
                                    {locale === 'en' ? 'Title (EN)' : 'ชื่อไฟล์ (EN)'}
                                </label>
                                <input
                                    id="new-doc-title-en"
                                    type="text"
                                    value={newDocTitleEn}
                                    onChange={(e) => setNewDocTitleEn(e.target.value)}
                                    className="admin-input"
                                    placeholder="Portfolio Deck 2026"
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
                                    <UploadIcon className="w-3.5 h-3.5" />
                                    <span>
                                        {uploadingDoc
                                            ? locale === 'en' ? 'Uploading...' : 'กำลังอัปโหลด...'
                                            : locale === 'en' ? 'Add File' : 'เพิ่มไฟล์'}
                                    </span>
                                </label>
                            </div>
                        </div>

                        {documents.length > 0 && (
                            <div className="space-y-2 pt-1">
                                {documents.map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-3"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <FileTextIcon className="w-4 h-4 text-violet-300 shrink-0" />
                                            <div className="min-w-0">
                                                <p className="text-xs sm:text-sm font-semibold text-white truncate">
                                                    {doc.title}
                                                    {doc.title_en && doc.title_en !== doc.title
                                                        ? ` / ${doc.title_en}`
                                                        : ''}
                                                </p>
                                                <p className="text-[11px] text-[var(--text-muted)] truncate">
                                                    {doc.file_name}
                                                    {doc.file_size ? ` · ${formatFileSize(doc.file_size)}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <a
                                                href={buildDownloadHref(doc.file_url, doc.file_name)}
                                                className="min-h-[34px] px-2.5 rounded-lg bg-white/[0.06] hover:bg-white/12 text-xs font-semibold text-slate-200 inline-flex items-center gap-1"
                                            >
                                                <DownloadIcon className="w-3.5 h-3.5" />
                                                <span>{locale === 'en' ? 'Download' : 'โหลด'}</span>
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => removeDocument(doc.id)}
                                                aria-label={locale === 'en' ? 'Remove document' : 'ลบเอกสาร'}
                                                className="min-h-[34px] min-w-[34px] rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 flex items-center justify-center cursor-pointer"
                                            >
                                                <TrashIcon className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Sticky Action Bar */}
            <div className="admin-sticky-bar">
                <span className="text-xs text-[var(--text-muted)] truncate">
                    {status
                        ? status.text
                        : locale === 'en' ? 'Click Save to publish changes' : 'กดบันทึกเพื่ออัปเดตข้อมูลบนเว็บ'}
                </span>
                <button
                    type="submit"
                    disabled={saving || isUploading}
                    className="admin-button shrink-0 min-w-[120px]"
                >
                    {saving ? t('admin.loading') : t('admin.save')}
                </button>
            </div>
        </form>
    )
}
