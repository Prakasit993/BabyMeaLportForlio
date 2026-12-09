'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveProjectsAction } from '@/lib/admin-actions'
import { uploadAdminFile } from '@/lib/admin-upload'
import {
    PROJECT_CATEGORY_OPTIONS,
    getProjectCategoryMeta,
    isProjectCategory,
    resolveProjectCategory,
} from '@/lib/project-categories'
import { isValidHttpUrl } from '@/lib/format'
import { useLanguage } from '@/lib/context/language-context'
import { CategoryIcon, PlusIcon, TrashIcon } from '@/components/Icons'
import type { Project, TechStack } from '@/lib/types'

interface ProjectsFormProps {
    projects: Project[]
    techStack: TechStack[]
    userEmail: string
}

interface EditableProject extends Partial<Project> {
    _localKey: string
}

interface StatusBanner {
    type: 'success' | 'error'
    text: string
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
const MAX_VIDEO_BYTES = 25 * 1024 * 1024 // 25 MB

export default function ProjectsForm({
    projects: initialProjects,
    techStack,
}: ProjectsFormProps) {
    const { t, locale } = useLanguage()
    const [projects, setProjects] = useState<EditableProject[]>(() =>
        initialProjects.length > 0
            ? initialProjects.map((project, idx) => ({
                  ...project,
                  _localKey: project.id || `initial-${idx}`,
                  category: resolveProjectCategory(project),
                  linked_tech_items: project.linked_tech_items || [],
              }))
            : [
                  {
                      _localKey: 'new-0',
                      title: '',
                      title_en: '',
                      category: 'web_app',
                      linked_tech_items: [],
                      subtitle: '',
                      subtitle_en: '',
                      description: '',
                      description_en: '',
                      icon: '🚀',
                      tags: [],
                      link_url: '',
                      sort_order: 1,
                  },
              ]
    )

    const [saving, setSaving] = useState(false)
    const [editLang, setEditLang] = useState<'th' | 'en'>('th')
    const [uploadingKey, setUploadingKey] = useState<string | null>(null)
    const [status, setStatus] = useState<StatusBanner | null>(null)
    const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>(() => {
        const firstKey = initialProjects[0]?.id || 'initial-0'
        return { [firstKey]: true, 'new-0': true }
    })
    const [pendingDeleteKey, setPendingDeleteKey] = useState<string | null>(null)
    const [showMigrationNotice, setShowMigrationNotice] = useState(false)
    const router = useRouter()

    const groupedTechItems = techStack.filter((group) => group.items.length > 0)

    useEffect(() => {
        if (!showMigrationNotice) return
        const handleDismiss = () => setShowMigrationNotice(false)
        const timeoutId = window.setTimeout(handleDismiss, 5000)
        window.addEventListener('pointerdown', handleDismiss)
        return () => {
            window.clearTimeout(timeoutId)
            window.removeEventListener('pointerdown', handleDismiss)
        }
    }, [showMigrationNotice])

    function maybeShowProblemNotice(errorMessage: string) {
        const normalized = errorMessage.toLowerCase()
        if (
            normalized.includes('schema cache') ||
            normalized.includes('could not find the') ||
            normalized.includes('does not exist') ||
            normalized.includes('linked_tech_items') ||
            normalized.includes('portfolio_projects')
        ) {
            setShowMigrationNotice(true)
        }
    }

    function handleChange(localKey: string, field: keyof Project, value: string | string[]) {
        setProjects((prev) =>
            prev.map((item) => (item._localKey === localKey ? { ...item, [field]: value } : item))
        )
    }

    function handleTagsChange(localKey: string, value: string) {
        const tags = value
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean)
        handleChange(localKey, 'tags', tags)
    }

    function handleLinkedTechToggle(localKey: string, techItem: string) {
        setProjects((prev) =>
            prev.map((project) => {
                if (project._localKey !== localKey) return project
                const currentItems = project.linked_tech_items || []
                const nextItems = currentItems.includes(techItem)
                    ? currentItems.filter((item) => item !== techItem)
                    : [...currentItems, techItem]
                return { ...project, linked_tech_items: nextItems }
            })
        )
    }

    function addProject() {
        const newKey = `new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
        setProjects((prev) => [
            ...prev,
            {
                _localKey: newKey,
                title: '',
                title_en: '',
                category: 'web_app',
                linked_tech_items: [],
                subtitle: '',
                subtitle_en: '',
                description: '',
                description_en: '',
                icon: '📦',
                tags: [],
                link_url: '',
                sort_order: prev.length + 1,
            },
        ])
        setExpandedKeys((prev) => ({ ...prev, [newKey]: true }))
    }

    function applyDescriptionTemplate(localKey: string, lang: 'th' | 'en') {
        const template =
            lang === 'th'
                ? 'ปัญหา: \n\nแก้ปัญหาด้วย: \n\nวัดผลได้: 1)  2)  3)'
                : 'Problem: \n\nSolution: \n\nMeasurable Impact: 1)  2)  3)'

        handleChange(localKey, lang === 'th' ? 'description' : 'description_en', template)
    }

    function confirmRemoveProject(localKey: string) {
        if (projects.length <= 1) return
        setProjects((prev) => prev.filter((item) => item._localKey !== localKey))
        setExpandedKeys((prev) => {
            const next = { ...prev }
            delete next[localKey]
            return next
        })
        setPendingDeleteKey(null)
    }

    function toggleProjectExpand(localKey: string) {
        setExpandedKeys((prev) => ({ ...prev, [localKey]: !prev[localKey] }))
    }

    function moveProject(index: number, direction: -1 | 1) {
        const target = index + direction
        if (target < 0 || target >= projects.length) return
        setProjects((prev) => {
            const next = [...prev]
            const [moved] = next.splice(index, 1)
            next.splice(target, 0, moved)
            return next
        })
    }

    function validateProjects(): string {
        for (let i = 0; i < projects.length; i++) {
            const p = projects[i]
            const row = i + 1
            if (!p.title?.trim()) {
                return locale === 'en'
                    ? `Project #${row}: Thai title is required.`
                    : `โปรเจกต์ #${row}: กรุณากรอกชื่อภาษาไทย`
            }
            if (!p.description?.trim()) {
                return locale === 'en'
                    ? `Project #${row}: Thai description is required.`
                    : `โปรเจกต์ #${row}: กรุณากรอกรายละเอียดภาษาไทย`
            }
            if ((p.tags || []).length === 0) {
                return locale === 'en'
                    ? `Project #${row}: Add at least 1 tag.`
                    : `โปรเจกต์ #${row}: กรุณาเพิ่มแท็กอย่างน้อย 1 รายการ`
            }
            if ((p.tags || []).length > 6) {
                return locale === 'en'
                    ? `Project #${row}: Maximum 6 tags allowed.`
                    : `โปรเจกต์ #${row}: ใส่แท็กได้สูงสุด 6 รายการ`
            }
            if (!isProjectCategory(p.category || '')) {
                return locale === 'en'
                    ? `Project #${row}: Select a valid category.`
                    : `โปรเจกต์ #${row}: กรุณาเลือกหมวดโปรเจกต์ให้ถูกต้อง`
            }
            if (p.link_url && p.link_url.trim() && !isValidHttpUrl(p.link_url.trim())) {
                return locale === 'en'
                    ? `Project #${row}: Link URL must start with http:// or https://`
                    : `โปรเจกต์ #${row}: ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://`
            }
        }
        return ''
    }

    async function handleMediaUpload(
        localKey: string,
        field: 'image_url' | 'video_url',
        e: React.ChangeEvent<HTMLInputElement>
    ) {
        const file = e.target.files?.[0]
        if (!file) return

        const maxBytes = field === 'image_url' ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES
        const expectedPrefix = field === 'image_url' ? 'image/' : 'video/'

        if (!file.type.startsWith(expectedPrefix)) {
            setStatus({
                type: 'error',
                text:
                    field === 'image_url'
                        ? locale === 'en' ? 'Please select a valid image file.' : 'กรุณาเลือกไฟล์รูปภาพที่ถูกต้อง'
                        : locale === 'en' ? 'Please select a valid video file.' : 'กรุณาเลือกไฟล์วิดีโอที่ถูกต้อง',
            })
            return
        }

        if (file.size > maxBytes) {
            setStatus({
                type: 'error',
                text:
                    field === 'image_url'
                        ? locale === 'en' ? 'Image size must not exceed 5 MB.' : 'ขนาดรูปภาพต้องไม่เกิน 5 MB'
                        : locale === 'en' ? 'Video size must not exceed 25 MB.' : 'ขนาดวิดีโอต้องไม่เกิน 25 MB',
            })
            return
        }

        const uploadToken = `${localKey}-${field}`
        setUploadingKey(uploadToken)
        setStatus(null)

        try {
            const { publicUrl } = await uploadAdminFile(
                file,
                field === 'image_url' ? 'project_image' : 'project_video'
            )

            handleChange(localKey, field, publicUrl)
            setStatus({
                type: 'success',
                text:
                    locale === 'en'
                        ? 'Media uploaded. Click Save All to persist.'
                        : 'อัปโหลดไฟล์แล้ว กดบันทึกทั้งหมดเพื่อยืนยัน',
            })
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            setStatus({
                type: 'error',
                text: `${t('admin.error')}${msg ? `: ${msg}` : ''}`,
            })
            maybeShowProblemNotice(msg)
        } finally {
            setUploadingKey(null)
            e.target.value = ''
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSaving(true)
        setStatus(null)

        try {
            const validationError = validateProjects()
            if (validationError) throw new Error(validationError)

            const normalizedProjects = projects.map((p, index) => ({
                id: p.id,
                title: p.title?.trim() || '',
                title_en: p.title_en?.trim() || '',
                category: resolveProjectCategory(p),
                subtitle: p.subtitle?.trim() || '',
                subtitle_en: p.subtitle_en?.trim() || '',
                description: p.description?.trim() || '',
                description_en: p.description_en?.trim() || '',
                icon: p.icon?.trim() || '📦',
                image_url: p.image_url || null,
                video_url: p.video_url || null,
                linked_tech_items: Array.from(new Set(p.linked_tech_items || [])),
                tags: p.tags || [],
                link_url: p.link_url?.trim() || null,
                sort_order: index + 1,
            }))

            const result = await saveProjectsAction({
                projects: normalizedProjects,
                initialIds: initialProjects.map((p) => p.id),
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
            maybeShowProblemNotice(msg)
        } finally {
            setSaving(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {showMigrationNotice && (
                <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[110] w-[min(92vw,720px)]">
                    <div
                        role="alert"
                        className="rounded-2xl border border-sky-400/30 bg-[#0b1530]/95 backdrop-blur-xl shadow-2xl p-5"
                    >
                        <p className="text-sm sm:text-base font-bold text-white">
                            {locale === 'en' ? 'Database schema update needed' : 'ตรวจพบว่าฐานข้อมูลยังขาดคอลัมน์ใหม่'}
                        </p>
                        <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-sky-100/90">
                            {locale === 'en'
                                ? 'Run portfolio_projects_add_category.sql and portfolio_projects_add_linked_tech_items.sql once in Supabase SQL Editor.'
                                : 'กรุณารันไฟล์ portfolio_projects_add_category.sql และ portfolio_projects_add_linked_tech_items.sql ใน Supabase SQL Editor อย่างละ 1 ครั้ง'}
                        </p>
                    </div>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                    {locale === 'en' ? `${projects.length} projects` : `${projects.length} โปรเจกต์`}
                </span>
                <button
                    type="button"
                    onClick={addProject}
                    className="admin-button admin-button-secondary text-xs"
                >
                    <PlusIcon className="w-4 h-4" />
                    <span>{t('admin.add_project')}</span>
                </button>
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

            <div className="space-y-3.5">
                {projects.map((project, index) => {
                    const resolvedCategory = resolveProjectCategory(project)
                    const categoryMeta = getProjectCategoryMeta(resolvedCategory, locale)
                    const isExpanded = Boolean(expandedKeys[project._localKey])
                    const imageUploading = uploadingKey === `${project._localKey}-image_url`
                    const videoUploading = uploadingKey === `${project._localKey}-video_url`

                    return (
                        <div
                            key={project._localKey}
                            className="p-4 sm:p-5 bg-white/[0.025] border border-white/10 rounded-2xl relative"
                        >
                            {/* Clickable Card Header */}
                            <div
                                role="button"
                                tabIndex={0}
                                aria-expanded={isExpanded}
                                onClick={() => toggleProjectExpand(project._localKey)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault()
                                        toggleProjectExpand(project._localKey)
                                    }
                                }}
                                className="flex flex-wrap items-center justify-between gap-3 cursor-pointer select-none"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    {project.image_url ? (
                                        <div className="w-11 h-8 rounded-lg overflow-hidden border border-white/15 bg-black/30 shrink-0">
                                            <img
                                                src={project.image_url}
                                                alt=""
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <span className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center font-bold text-xs text-indigo-200 shrink-0 tabular-nums">
                                            {index + 1}
                                        </span>
                                    )}
                                    <div className="min-w-0">
                                        <p className="font-bold text-white text-sm truncate">
                                            {(locale === 'en'
                                                ? project.title_en || project.title
                                                : project.title || project.title_en) ||
                                                (locale === 'en' ? 'Untitled Project' : 'ยังไม่มีชื่อโปรเจกต์')}
                                        </p>
                                        <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                            <CategoryIcon category={resolvedCategory} className="w-3 h-3 text-[var(--accent-tertiary)]" />
                                            <span>{categoryMeta.label}</span>
                                        </span>
                                    </div>
                                </div>

                                <div
                                    className="flex items-center gap-1.5"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <button
                                        type="button"
                                        disabled={index === 0}
                                        onClick={() => moveProject(index, -1)}
                                        aria-label="Move up"
                                        className="min-h-[32px] min-w-[32px] rounded-lg bg-white/[0.06] border border-white/10 text-xs font-bold text-slate-200 hover:bg-white/12 disabled:opacity-35 cursor-pointer"
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        disabled={index === projects.length - 1}
                                        onClick={() => moveProject(index, 1)}
                                        aria-label="Move down"
                                        className="min-h-[32px] min-w-[32px] rounded-lg bg-white/[0.06] border border-white/10 text-xs font-bold text-slate-200 hover:bg-white/12 disabled:opacity-35 cursor-pointer"
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => toggleProjectExpand(project._localKey)}
                                        aria-expanded={isExpanded}
                                        className="min-h-[32px] px-2.5 rounded-lg bg-white/[0.06] border border-white/10 text-xs font-semibold text-slate-200 hover:bg-white/12 transition-colors cursor-pointer"
                                    >
                                        {isExpanded
                                            ? locale === 'en' ? 'Collapse' : 'ย่อ'
                                            : locale === 'en' ? 'Edit' : 'แก้ไข'}
                                    </button>

                                    {projects.length > 1 &&
                                        (pendingDeleteKey === project._localKey ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => confirmRemoveProject(project._localKey)}
                                                    className="min-h-[32px] px-2.5 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors cursor-pointer"
                                                >
                                                    {locale === 'en' ? 'Confirm' : 'ยืนยัน'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setPendingDeleteKey(null)}
                                                    className="min-h-[32px] px-2.5 rounded-lg bg-white/10 text-slate-200 text-xs font-semibold hover:bg-white/15 transition-colors cursor-pointer"
                                                >
                                                    {locale === 'en' ? 'Cancel' : 'ยกเลิก'}
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => setPendingDeleteKey(project._localKey)}
                                                aria-label={locale === 'en' ? 'Remove project' : 'ลบโปรเจกต์'}
                                                className="min-h-[32px] px-2 rounded-lg bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 inline-flex items-center transition-colors cursor-pointer"
                                            >
                                                <TrashIcon className="w-3.5 h-3.5" />
                                            </button>
                                        ))}
                                </div>
                            </div>

                            {isExpanded && (
                                <div className="space-y-4 mt-4 pt-4 border-t border-white/[0.08]">
                                    {/* Media Upload */}
                                    <div className="grid md:grid-cols-2 gap-4 p-3.5 bg-white/[0.02] rounded-xl border border-white/[0.08]">
                                        <div className="admin-grid-item">
                                            <label className="admin-label">
                                                {locale === 'en' ? 'Cover Image (≤ 5 MB)' : 'รูปปก (≤ 5 MB)'}
                                            </label>
                                            <div className="flex items-center gap-3">
                                                <div className="relative w-16 h-11 rounded-lg overflow-hidden bg-white/[0.05] border border-dashed border-white/20 flex items-center justify-center shrink-0">
                                                    {project.image_url ? (
                                                        <img
                                                            src={project.image_url}
                                                            alt={project.title || 'Project thumbnail'}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-[10px] text-[var(--text-muted)]">16:10</span>
                                                    )}
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        id={`image-upload-${project._localKey}`}
                                                        className="hidden"
                                                        disabled={imageUploading}
                                                        onChange={(e) =>
                                                            handleMediaUpload(project._localKey, 'image_url', e)
                                                        }
                                                    />
                                                    <label
                                                        htmlFor={`image-upload-${project._localKey}`}
                                                        className="admin-button admin-button-secondary text-xs cursor-pointer"
                                                    >
                                                        {imageUploading
                                                            ? locale === 'en' ? 'Uploading...' : 'กำลังอัปโหลด...'
                                                            : locale === 'en' ? 'Upload' : 'อัปโหลด'}
                                                    </label>
                                                    {project.image_url && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleChange(project._localKey, 'image_url', '')}
                                                            className="min-h-[40px] px-3 rounded-xl border border-red-500/25 bg-red-500/10 text-xs font-semibold text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer"
                                                        >
                                                            {locale === 'en' ? 'Clear' : 'เอาออก'}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="admin-grid-item">
                                            <label className="admin-label">
                                                {locale === 'en' ? 'Video (≤ 25 MB)' : 'วิดีโอ (≤ 25 MB)'}
                                            </label>
                                            <div className="flex items-center gap-3">
                                                <div className="relative w-16 h-11 rounded-lg overflow-hidden bg-white/[0.05] border border-dashed border-white/20 flex items-center justify-center shrink-0">
                                                    <span className="text-[11px] font-semibold text-slate-300">
                                                        {project.video_url ? 'MP4' : '—'}
                                                    </span>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <input
                                                        type="file"
                                                        accept="video/*"
                                                        id={`video-upload-${project._localKey}`}
                                                        className="hidden"
                                                        disabled={videoUploading}
                                                        onChange={(e) =>
                                                            handleMediaUpload(project._localKey, 'video_url', e)
                                                        }
                                                    />
                                                    <label
                                                        htmlFor={`video-upload-${project._localKey}`}
                                                        className="admin-button admin-button-secondary text-xs cursor-pointer"
                                                    >
                                                        {videoUploading
                                                            ? locale === 'en' ? 'Uploading...' : 'กำลังอัปโหลด...'
                                                            : locale === 'en' ? 'Upload' : 'อัปโหลด'}
                                                    </label>
                                                    {project.video_url && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleChange(project._localKey, 'video_url', '')}
                                                            className="min-h-[40px] px-3 rounded-xl border border-red-500/25 bg-red-500/10 text-xs font-semibold text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer"
                                                        >
                                                            {locale === 'en' ? 'Clear' : 'เอาออก'}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Category, Link, Icon */}
                                    <div className="grid sm:grid-cols-4 gap-3">
                                        <div className="sm:col-span-1">
                                            <label htmlFor={`proj-cat-${project._localKey}`} className="admin-label">
                                                {locale === 'en' ? 'Category' : 'หมวดหมู่'}
                                            </label>
                                            <select
                                                id={`proj-cat-${project._localKey}`}
                                                value={resolvedCategory}
                                                onChange={(e) =>
                                                    handleChange(project._localKey, 'category', e.target.value)
                                                }
                                                className="admin-input"
                                            >
                                                {PROJECT_CATEGORY_OPTIONS.map((category) => {
                                                    const meta = getProjectCategoryMeta(category, locale)
                                                    return (
                                                        <option key={category} value={category}>
                                                            {meta.label}
                                                        </option>
                                                    )
                                                })}
                                            </select>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label htmlFor={`proj-url-${project._localKey}`} className="admin-label">
                                                URL
                                            </label>
                                            <input
                                                id={`proj-url-${project._localKey}`}
                                                type="url"
                                                value={project.link_url || ''}
                                                onChange={(e) =>
                                                    handleChange(project._localKey, 'link_url', e.target.value)
                                                }
                                                className="admin-input"
                                                placeholder="https://..."
                                            />
                                        </div>

                                        <div className="sm:col-span-1">
                                            <label htmlFor={`proj-icon-${project._localKey}`} className="admin-label">
                                                {locale === 'en' ? 'Icon' : 'ไอคอน'}
                                            </label>
                                            <input
                                                id={`proj-icon-${project._localKey}`}
                                                type="text"
                                                value={project.icon || ''}
                                                onChange={(e) =>
                                                    handleChange(project._localKey, 'icon', e.target.value)
                                                }
                                                className="admin-input text-center text-lg"
                                                placeholder="🚀"
                                            />
                                        </div>
                                    </div>

                                    {/* Single-Language Toggle + Fields */}
                                    <div className="pt-3 border-t border-white/[0.08] space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-semibold text-[var(--text-muted)]">
                                                {editLang === 'th' ? t('admin.content.thai') : t('admin.content.english')}
                                            </span>
                                            <div className="inline-flex p-0.5 rounded-lg bg-white/[0.04] border border-white/10 gap-0.5">
                                                {(['th', 'en'] as const).map((langKey) => (
                                                    <button
                                                        key={langKey}
                                                        type="button"
                                                        aria-pressed={editLang === langKey}
                                                        onClick={() => setEditLang(langKey)}
                                                        className={`min-h-[26px] px-2.5 rounded-md text-[11px] font-bold uppercase transition-all cursor-pointer ${
                                                            editLang === langKey
                                                                ? 'bg-[var(--accent-primary)] text-white'
                                                                : 'text-[var(--text-muted)] hover:text-white'
                                                        }`}
                                                    >
                                                        {langKey}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {editLang === 'th' ? (
                                            <div className="space-y-3">
                                                <div className="grid md:grid-cols-2 gap-3">
                                                    <div>
                                                        <label htmlFor={`proj-title-th-${project._localKey}`} className="admin-label">
                                                            ชื่อโปรเจกต์ (TH) *
                                                        </label>
                                                        <input
                                                            id={`proj-title-th-${project._localKey}`}
                                                            type="text"
                                                            value={project.title || ''}
                                                            onChange={(e) =>
                                                                handleChange(project._localKey, 'title', e.target.value)
                                                            }
                                                            className="admin-input"
                                                            placeholder="ชื่อโปรเจกต์ภาษาไทย"
                                                            required
                                                        />
                                                    </div>
                                                    <div>
                                                        <label htmlFor={`proj-sub-th-${project._localKey}`} className="admin-label">
                                                            คำโปรย (TH)
                                                        </label>
                                                        <input
                                                            id={`proj-sub-th-${project._localKey}`}
                                                            type="text"
                                                            value={project.subtitle || ''}
                                                            onChange={(e) =>
                                                                handleChange(project._localKey, 'subtitle', e.target.value)
                                                            }
                                                            className="admin-input"
                                                            placeholder="คำโปรยสั้น ๆ"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                                        <label htmlFor={`proj-desc-th-${project._localKey}`} className="admin-label mb-0">
                                                            รายละเอียด (TH) *
                                                        </label>
                                                        <button
                                                            type="button"
                                                            onClick={() => applyDescriptionTemplate(project._localKey, 'th')}
                                                            className="px-2.5 py-0.5 rounded-md border border-white/10 bg-white/[0.05] hover:bg-white/10 text-[11px] font-semibold text-slate-300 transition-colors cursor-pointer"
                                                        >
                                                            Template
                                                        </button>
                                                    </div>
                                                    <textarea
                                                        id={`proj-desc-th-${project._localKey}`}
                                                        value={project.description || ''}
                                                        onChange={(e) =>
                                                            handleChange(project._localKey, 'description', e.target.value)
                                                        }
                                                        className="admin-input resize-y"
                                                        rows={5}
                                                        placeholder="ปัญหา: ... / แก้ปัญหาด้วย: ... / วัดผลได้: ..."
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                <div className="grid md:grid-cols-2 gap-3">
                                                    <div>
                                                        <label htmlFor={`proj-title-en-${project._localKey}`} className="admin-label">
                                                            Title (EN)
                                                        </label>
                                                        <input
                                                            id={`proj-title-en-${project._localKey}`}
                                                            type="text"
                                                            value={project.title_en || ''}
                                                            onChange={(e) =>
                                                                handleChange(project._localKey, 'title_en', e.target.value)
                                                            }
                                                            className="admin-input"
                                                            placeholder="Project Title in English"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label htmlFor={`proj-sub-en-${project._localKey}`} className="admin-label">
                                                            Subtitle (EN)
                                                        </label>
                                                        <input
                                                            id={`proj-sub-en-${project._localKey}`}
                                                            type="text"
                                                            value={project.subtitle_en || ''}
                                                            onChange={(e) =>
                                                                handleChange(project._localKey, 'subtitle_en', e.target.value)
                                                            }
                                                            className="admin-input"
                                                            placeholder="Short subtitle"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                                        <label htmlFor={`proj-desc-en-${project._localKey}`} className="admin-label mb-0">
                                                            Description (EN)
                                                        </label>
                                                        <button
                                                            type="button"
                                                            onClick={() => applyDescriptionTemplate(project._localKey, 'en')}
                                                            className="px-2.5 py-0.5 rounded-md border border-white/10 bg-white/[0.05] hover:bg-white/10 text-[11px] font-semibold text-slate-300 transition-colors cursor-pointer"
                                                        >
                                                            Template
                                                        </button>
                                                    </div>
                                                    <textarea
                                                        id={`proj-desc-en-${project._localKey}`}
                                                        value={project.description_en || ''}
                                                        onChange={(e) =>
                                                            handleChange(project._localKey, 'description_en', e.target.value)
                                                        }
                                                        className="admin-input resize-y"
                                                        rows={5}
                                                        placeholder="Problem: ... / Solution: ... / Impact: ..."
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Tags */}
                                    <div className="pt-3 border-t border-white/[0.08]">
                                        <label htmlFor={`proj-tags-${project._localKey}`} className="admin-label">
                                            {locale === 'en' ? 'Tags (comma separated, 1–6) *' : 'แท็ก (คั่นด้วย , สูงสุด 6) *'}
                                        </label>
                                        <input
                                            id={`proj-tags-${project._localKey}`}
                                            type="text"
                                            value={project.tags?.join(', ') || ''}
                                            onChange={(e) => handleTagsChange(project._localKey, e.target.value)}
                                            className="admin-input"
                                            placeholder="Next.js, Supabase, n8n"
                                        />
                                    </div>

                                    {/* Collapsible Linked Tech Items */}
                                    {groupedTechItems.length > 0 && (
                                        <details className="pt-3 border-t border-white/[0.08]">
                                            <summary className="cursor-pointer select-none text-xs font-semibold text-slate-300 hover:text-white flex items-center justify-between py-1">
                                                <span>
                                                    {locale === 'en'
                                                        ? `Linked Tech (${(project.linked_tech_items || []).length})`
                                                        : `เชื่อมเทคโนโลยี (${(project.linked_tech_items || []).length})`}
                                                </span>
                                                <span className="text-[11px] text-[var(--text-muted)]">
                                                    {locale === 'en' ? 'Click to expand' : 'คลิกเลือก'}
                                                </span>
                                            </summary>
                                            <div className="grid sm:grid-cols-2 gap-3 mt-3">
                                                {groupedTechItems.map((group) => (
                                                    <div
                                                        key={group.id}
                                                        className="rounded-xl border border-white/10 bg-white/[0.02] p-3"
                                                    >
                                                        <p className="text-[11px] font-bold text-slate-300 mb-2">
                                                            {locale === 'en'
                                                                ? group.category_en || group.category
                                                                : group.category || group.category_en}
                                                        </p>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {group.items.map((item) => {
                                                                const isSelected = (
                                                                    project.linked_tech_items || []
                                                                ).includes(item)
                                                                return (
                                                                    <button
                                                                        key={`${group.id}-${item}`}
                                                                        type="button"
                                                                        aria-pressed={isSelected}
                                                                        onClick={() =>
                                                                            handleLinkedTechToggle(
                                                                                project._localKey,
                                                                                item
                                                                            )
                                                                        }
                                                                        className={`min-h-[30px] px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                                                                            isSelected
                                                                                ? 'bg-indigo-500/25 border-indigo-400/50 text-white'
                                                                                : 'bg-white/[0.04] border-white/10 text-[var(--text-secondary)] hover:text-white'
                                                                        }`}
                                                                    >
                                                                        {item}
                                                                    </button>
                                                                )
                                                            })}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </details>
                                    )}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            <div className="admin-sticky-bar">
                <span className="text-xs text-[var(--text-muted)] truncate">
                    {status
                        ? status.text
                        : locale === 'en' ? `${projects.length} projects ready` : `ทั้งหมด ${projects.length} โปรเจกต์`}
                </span>
                <button
                    type="submit"
                    disabled={saving || Boolean(uploadingKey)}
                    className="admin-button shrink-0 min-w-[140px]"
                >
                    {saving ? t('admin.loading') : t('admin.save_all')}
                </button>
            </div>
        </form>
    )
}
