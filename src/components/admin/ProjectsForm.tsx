'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { logAudit } from '@/lib/audit'
import type { Project, TechStack } from '@/lib/types'
import { PROJECT_CATEGORY_OPTIONS, getProjectCategoryMeta, isProjectCategory, resolveProjectCategory } from '@/lib/project-categories'

import { useLanguage } from '@/lib/context/language-context'

interface ProjectsFormProps {
    projects: Project[]
    techStack: TechStack[]
    userEmail: string
}

export default function ProjectsForm({ projects: initialProjects, techStack, userEmail }: ProjectsFormProps) {
    const { t, locale } = useLanguage()
    const [projects, setProjects] = useState<Partial<Project>[]>(() =>
        initialProjects.length > 0
            ? initialProjects.map(project => ({
                ...project,
                category: resolveProjectCategory(project),
                linked_tech_items: project.linked_tech_items || [],
            }))
            : [
                {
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
                }
            ]
    )
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [expandedProjects, setExpandedProjects] = useState<Record<number, boolean>>({ 0: true })
    const [showMigrationNotice, setShowMigrationNotice] = useState(false)
    const router = useRouter()
    const groupedTechItems = techStack.filter(group => group.items.length > 0)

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
        const shouldShowMigrationHelp =
            normalized.includes('schema cache') ||
            normalized.includes('could not find the') ||
            normalized.includes('does not exist') ||
            normalized.includes('linked_tech_items') ||
            normalized.includes('portfolio_projects')

        if (shouldShowMigrationHelp) {
            setShowMigrationNotice(true)
        }
    }

    function handleChange(index: number, field: string, value: string | string[]) {
        setProjects(prev => {
            const updated = [...prev]
            updated[index] = { ...updated[index], [field]: value }
            return updated
        })
    }

    function handleTagsChange(index: number, value: string) {
        const tags = value.split(',').map(tag => tag.trim()).filter(Boolean)
        handleChange(index, 'tags', tags)
    }

    function handleLinkedTechToggle(index: number, item: string) {
        const currentItems = projects[index].linked_tech_items || []
        const nextItems = currentItems.includes(item)
            ? currentItems.filter(currentItem => currentItem !== item)
            : [...currentItems, item]

        handleChange(index, 'linked_tech_items', nextItems)
    }

    function addProject() {
        setProjects(prev => [
            ...prev,
            {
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
            }
        ])
    }

    function applyDescriptionTemplate(index: number, lang: 'th' | 'en') {
        const template = lang === 'th'
            ? `ปัญหา: 

แก้ปัญหาด้วย: 

วัดผลได้: 1)  2)  3)`
            : `Problem: 

Solution: 

Measurable Impact: 1)  2)  3)`

        handleChange(index, lang === 'th' ? 'description' : 'description_en', template)
    }

    function removeProject(index: number) {
        if (projects.length === 1) return
        setProjects(prev => prev.filter((_, i) => i !== index))
        setExpandedProjects(prev => {
            const next: Record<number, boolean> = {}
            Object.entries(prev).forEach(([key, value]) => {
                const numericKey = Number(key)
                if (numericKey < index) next[numericKey] = value
                if (numericKey > index) next[numericKey - 1] = value
            })
            if (Object.keys(next).length === 0) next[0] = true
            return next
        })
    }

    function toggleProjectExpand(index: number) {
        setExpandedProjects(prev => ({
            ...prev,
            [index]: !prev[index]
        }))
    }

    function isValidHttpUrl(value: string) {
        try {
            const url = new URL(value)
            return url.protocol === 'http:' || url.protocol === 'https:'
        } catch {
            return false
        }
    }

    function validateProjects() {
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

    async function handleMediaUpload(index: number, field: 'image_url' | 'video_url', e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return

        setLoading(true)
        setMessage('')
        try {
            const supabase = createClient()
            const fileExt = file.name.split('.').pop()
            const fileName = `project-${field}-${Date.now()}.${fileExt}`

            const { error: uploadError } = await supabase.storage
                .from('portfolio')
                .upload(fileName, file, { upsert: true })

            if (uploadError) throw new Error(`อัพโหลดไม่สำเร็จ: ${uploadError.message}`)

            const { data: { publicUrl } } = supabase.storage
                .from('portfolio')
                .getPublicUrl(fileName)

            handleChange(index, field, publicUrl)
            setMessage(t('admin.success'))
        } catch (error: any) {
            console.error(error)
            setMessage(t('admin.error'))
            maybeShowProblemNotice(error?.message || '')
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        try {
            const supabase = createClient()
            const validationError = validateProjects()
            if (validationError) throw new Error(validationError)

            const mapProjectPayload = (p: Partial<Project>, index: number) => ({
                id: p.id,
                title: p.title || '',
                title_en: p.title_en || '',
                category: resolveProjectCategory(p),
                subtitle: p.subtitle || '',
                subtitle_en: p.subtitle_en || '',
                description: p.description || '',
                description_en: p.description_en || '',
                icon: p.icon || '📦',
                image_url: p.image_url || null,
                video_url: p.video_url || null,
                linked_tech_items: Array.from(new Set(p.linked_tech_items || [])),
                tags: p.tags || [],
                link_url: p.link_url || null,
                sort_order: index + 1
            })

            const normalizedProjects = projects.map((p, index) => mapProjectPayload(p, index))

            // 1) Delete only removed rows
            const initialIds = initialProjects.map(p => p.id)
            const currentIds = normalizedProjects
                .map(p => p.id)
                .filter((id): id is string => typeof id === 'string' && id.length > 0)
            const removedIds = initialIds.filter(id => !currentIds.includes(id))

            if (removedIds.length > 0) {
                const { error: deleteError } = await supabase
                    .from('portfolio_projects')
                    .delete()
                    .in('id', removedIds)
                if (deleteError) throw deleteError
            }

            // 2) Upsert existing rows by id
            const existingRows = normalizedProjects
                .filter(p => typeof p.id === 'string' && p.id.length > 0)
                .map(({ id, ...rest }) => ({ id, ...rest }))

            if (existingRows.length > 0) {
                const { error: upsertError } = await supabase
                    .from('portfolio_projects')
                    .upsert(existingRows, { onConflict: 'id' })
                if (upsertError) throw upsertError
            }

            // 3) Insert brand new rows
            const newRows = normalizedProjects
                .filter(p => !p.id)
                .map(({ id: _id, ...rest }) => rest)

            if (newRows.length > 0) {
                const { error: insertError } = await supabase
                    .from('portfolio_projects')
                    .insert(newRows)
                if (insertError) throw insertError
            }

            // Log the update
            await logAudit({
                action: 'UPDATE',
                tableName: 'portfolio_projects',
                newData: { projects: normalizedProjects },
                userEmail: userEmail
            })

            setMessage(t('admin.success'))
            router.refresh()
        } catch (error: any) {
            console.error(error)
            setMessage(`${t('admin.error')}: ${error.message || ''}`)
            maybeShowProblemNotice(error?.message || '')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {showMigrationNotice && (
                <div className="fixed inset-0 z-[110] pointer-events-none">
                    <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px]"></div>
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 w-[min(92vw,760px)] pointer-events-none">
                        <div className="rounded-3xl border border-sky-400/25 bg-[rgba(10,20,45,0.88)] backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.35)] overflow-hidden">
                            <div className="h-1 bg-gradient-to-r from-sky-400/0 via-sky-400/90 to-cyan-300/0"></div>
                            <div className="px-5 py-4 sm:px-6 sm:py-5">
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-sky-400/10 border border-sky-300/20 flex items-center justify-center text-lg text-sky-200 shrink-0">
                                        i
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm sm:text-base font-bold text-white">
                                            {locale === 'en' ? 'Database setup issue detected' : 'ตรวจพบปัญหาการตั้งค่าฐานข้อมูล'}
                                        </p>
                                        <p className="mt-1 text-xs sm:text-sm leading-relaxed text-sky-100/90">
                                            {locale === 'en'
                                                ? 'A project save error suggests the new database fields are not ready yet. Run `portfolio_projects_add_category.sql` and `portfolio_projects_add_linked_tech_items.sql` once in Supabase SQL Editor.'
                                                : 'การบันทึกโปรเจกต์มีปัญหา ซึ่งมักเกิดจากฐานข้อมูลยังไม่ได้เพิ่ม field ใหม่ ให้รัน `portfolio_projects_add_category.sql` และ `portfolio_projects_add_linked_tech_items.sql` ใน Supabase SQL Editor อย่างละ 1 ครั้ง'}
                                        </p>
                                        <p className="mt-2 text-[11px] sm:text-xs text-sky-200/80">
                                            {locale === 'en'
                                                ? 'This popup will fade in 5 seconds, or click anywhere to dismiss.'
                                                : 'popup นี้จะหายอัตโนมัติใน 5 วินาที หรือคลิกตรงไหนก็ได้เพื่อปิด'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{t('admin.projects.title')}</h2>
                <button
                    type="button"
                    onClick={addProject}
                    className="admin-button admin-button-secondary text-sm"
                >
                    {t('admin.add_project')}
                </button>
            </div>

            {message && (
                <div className={`p-4 rounded-lg text-sm ${message.toLowerCase().includes('success') || message.includes('สำเร็จ') ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
                    {message}
                </div>
            )}

            <div className="space-y-12">
                {projects.map((project, index) => (
                    <div key={index} className="p-8 bg-[var(--bg-glass)] border border-[var(--border-glass)] rounded-2xl relative group/card">
                        <div className="absolute -top-4 -left-4 w-12 h-12 bg-[var(--accent-primary)]/10 rounded-xl flex items-center justify-center font-bold text-lg border border-[var(--accent-primary)]/20 shadow-xl">
                            {index + 1}
                        </div>

                        <div className="flex items-center justify-between mb-6">
                            <button
                                type="button"
                                onClick={() => toggleProjectExpand(index)}
                                className="lg:hidden min-h-11 px-4 py-2 bg-white/5 border border-white/10 text-sm font-semibold rounded-xl text-[var(--text-secondary)] hover:text-white transition-colors"
                            >
                                {expandedProjects[index]
                                    ? (locale === 'en' ? 'Collapse section' : 'ย่อหัวข้อนี้')
                                    : (locale === 'en' ? 'Expand section' : 'ขยายหัวข้อนี้')}
                            </button>

                            <div className="text-xs text-[var(--text-muted)] truncate max-w-[55%] lg:max-w-[65%]">
                                <div className="font-semibold truncate">
                                    {(locale === 'en' ? (project.title_en || project.title) : (project.title || project.title_en)) || (locale === 'en' ? 'Untitled Project' : 'ยังไม่มีชื่อโปรเจกต์')}
                                </div>
                                <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] tracking-[0.18em] uppercase">
                                    <span>{getProjectCategoryMeta(resolveProjectCategory(project), locale).icon}</span>
                                    <span>{getProjectCategoryMeta(resolveProjectCategory(project), locale).label}</span>
                                </div>
                            </div>

                            {projects.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeProject(index)}
                                    className="min-h-11 px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl text-sm font-bold transition-all"
                                >
                                    ลบชุดนี้
                                </button>
                            )}
                        </div>

                        <div className={expandedProjects[index] ? 'block' : 'hidden lg:block'}>
                            {/* Media Upload Section */}
                            <div className="grid md:grid-cols-2 gap-8 mb-8 p-8 bg-white/5 rounded-2xl border border-white/5">
                            <div className="admin-grid-item">
                                <label className="admin-label text-[var(--accent-primary)]">Project Image / Thumbnail</label>
                                <div className="flex items-center gap-6">
                                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white/5 border border-dashed border-white/20 flex items-center justify-center">
                                        {project.image_url ? (
                                            <img src={project.image_url} alt="Project" className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-2xl">🖼️</span>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            id={`image-upload-${index}`}
                                            className="hidden"
                                            onChange={(e) => handleMediaUpload(index, 'image_url', e)}
                                        />
                                        <label htmlFor={`image-upload-${index}`} className="admin-button admin-button-secondary text-xs cursor-pointer block text-center">
                                            {loading ? '...' : 'อัพโหลดรูปภาพ'}
                                        </label>
                                        {project.image_url && (
                                            <button type="button" onClick={() => handleChange(index, 'image_url', '')} className="min-h-11 px-3 mt-2 rounded-xl border border-red-500/20 bg-red-500/10 text-sm font-semibold text-red-400 hover:bg-red-500/20 transition-colors">เอาออก</button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="admin-grid-item">
                                <label className="admin-label text-[var(--accent-secondary)]">Project Video (Optional)</label>
                                <div className="flex items-center gap-6">
                                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white/5 border border-dashed border-white/20 flex items-center justify-center">
                                        {project.video_url ? (
                                            <span className="text-2xl">📹</span>
                                        ) : (
                                            <span className="text-2xl">🎥</span>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <input
                                            type="file"
                                            accept="video/*"
                                            id={`video-upload-${index}`}
                                            className="hidden"
                                            onChange={(e) => handleMediaUpload(index, 'video_url', e)}
                                        />
                                        <label htmlFor={`video-upload-${index}`} className="admin-button admin-button-secondary text-xs cursor-pointer block text-center">
                                            {loading ? '...' : 'อัพโหลดวิดีโอ'}
                                        </label>
                                        {project.video_url && (
                                            <button type="button" onClick={() => handleChange(index, 'video_url', '')} className="min-h-11 px-3 mt-2 rounded-xl border border-red-500/20 bg-red-500/10 text-sm font-semibold text-red-400 hover:bg-red-500/20 transition-colors">เอาออก</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                            </div>

                            <div className="grid md:grid-cols-3 gap-8 mb-10">
                            <div className="admin-grid-item">
                                <label className="admin-label">Icon (Emoji)</label>
                                <input
                                    type="text"
                                    value={project.icon || ''}
                                    onChange={(e) => handleChange(index, 'icon', e.target.value)}
                                    className="admin-input text-center text-2xl"
                                    placeholder="🚀"
                                />
                            </div>
                            <div className="admin-grid-item">
                                <label className="admin-label">{locale === 'en' ? 'Project Category' : 'หมวดโปรเจกต์'}</label>
                                <select
                                    value={project.category || resolveProjectCategory(project)}
                                    onChange={(e) => handleChange(index, 'category', e.target.value)}
                                    className="admin-input"
                                >
                                    {PROJECT_CATEGORY_OPTIONS.map((category) => {
                                        const meta = getProjectCategoryMeta(category, locale)
                                        return (
                                            <option key={category} value={category}>
                                                {meta.icon} {meta.label}
                                            </option>
                                        )
                                    })}
                                </select>
                                <p className="text-[11px] text-[var(--text-muted)] mt-2">
                                    {getProjectCategoryMeta(resolveProjectCategory(project), locale).capability}
                                </p>
                            </div>
                            <div className="admin-grid-item">
                                <label className="admin-label">Link URL / View Details</label>
                                <input
                                    type="url"
                                    value={project.link_url || ''}
                                    onChange={(e) => handleChange(index, 'link_url', e.target.value)}
                                    className="admin-input"
                                    placeholder="https://your-project-link.com"
                                />
                            </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-10 mb-8 pt-8 border-t border-white/5">
                            {/* Thai Content */}
                            <div className="space-y-6">
                                <h4 className="admin-section-header text-[var(--accent-primary)]">🇹🇭 Thai Content</h4>
                                <div className="admin-grid-item">
                                    <label className="admin-label">Project Title (TH)</label>
                                    <input
                                        type="text"
                                        value={project.title || ''}
                                        onChange={(e) => handleChange(index, 'title', e.target.value)}
                                        className="admin-input"
                                        placeholder="ชื่อโปรเจคภาษาไทย"
                                        required
                                    />
                                </div>
                                <div className="admin-grid-item">
                                    <label className="admin-label">Subtitle (TH)</label>
                                    <input
                                        type="text"
                                        value={project.subtitle || ''}
                                        onChange={(e) => handleChange(index, 'subtitle', e.target.value)}
                                        className="admin-input"
                                        placeholder="คำอธิบายสั้นๆ ภาษาไทย"
                                    />
                                </div>
                                <div className="admin-grid-item">
                                    <div className="flex items-center justify-between gap-3">
                                        <label className="admin-label !mb-0">Description (TH)</label>
                                        <button
                                            type="button"
                                            onClick={() => applyDescriptionTemplate(index, 'th')}
                                            className="min-h-10 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-semibold text-[var(--text-secondary)] transition-colors"
                                        >
                                            ใช้ Template
                                        </button>
                                    </div>
                                    <textarea
                                        value={project.description || ''}
                                        onChange={(e) => handleChange(index, 'description', e.target.value)}
                                        className="admin-input resize-none"
                                        rows={6}
                                        placeholder="ใส่ตามรูปแบบ: ปัญหา / แก้ปัญหาด้วย / วัดผลได้"
                                    />
                                    <p className="text-[11px] text-[var(--text-muted)]">
                                        แนะนำให้เขียนเป็น 3 บล็อกเพื่อให้หน้า Portfolio อ่านเข้าใจง่ายบนมือถือ
                                    </p>
                                </div>
                            </div>

                            {/* English Content */}
                            <div className="space-y-6">
                                <h4 className="admin-section-header text-[var(--accent-secondary)]">🇺🇸 English Content</h4>
                                <div className="admin-grid-item">
                                    <label className="admin-label">Project Title (EN)</label>
                                    <input
                                        type="text"
                                        value={project.title_en || ''}
                                        onChange={(e) => handleChange(index, 'title_en', e.target.value)}
                                        className="admin-input"
                                        placeholder="Project Title in English"
                                    />
                                </div>
                                <div className="admin-grid-item">
                                    <label className="admin-label">Subtitle (EN)</label>
                                    <input
                                        type="text"
                                        value={project.subtitle_en || ''}
                                        onChange={(e) => handleChange(index, 'subtitle_en', e.target.value)}
                                        className="admin-input"
                                        placeholder="Short subtitle in English"
                                    />
                                </div>
                                <div className="admin-grid-item">
                                    <div className="flex items-center justify-between gap-3">
                                        <label className="admin-label !mb-0">Description (EN)</label>
                                        <button
                                            type="button"
                                            onClick={() => applyDescriptionTemplate(index, 'en')}
                                            className="min-h-10 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-semibold text-[var(--text-secondary)] transition-colors"
                                        >
                                            Use Template
                                        </button>
                                    </div>
                                    <textarea
                                        value={project.description_en || ''}
                                        onChange={(e) => handleChange(index, 'description_en', e.target.value)}
                                        className="admin-input resize-none"
                                        rows={6}
                                        placeholder="Use format: Problem / Solution / Measurable Impact"
                                    />
                                    <p className="text-[11px] text-[var(--text-muted)]">
                                        Keep each part concise for better readability on phone and laptop screens.
                                    </p>
                                </div>
                            </div>
                            </div>

                            <div className="pt-8 border-t border-white/5 admin-grid-item">
                            <label className="admin-label">Tags (คั่นด้วย ,)</label>
                            <input
                                type="text"
                                value={project.tags?.join(', ') || ''}
                                onChange={(e) => handleTagsChange(index, e.target.value)}
                                className="admin-input"
                                placeholder="AI Integration, Next.js, Automation"
                            />
                            <p className="text-[11px] text-[var(--text-muted)]">
                                {locale === 'en'
                                    ? 'Tip: keep 3-6 focused tags so users scan your project faster.'
                                    : 'แนะนำ 3-6 แท็กที่ตรงประเด็น เพื่อให้คนดูสแกนเข้าใจเร็ว'}
                            </p>
                            </div>

                            <div className="pt-8 border-t border-white/5 admin-grid-item">
                            <div className="flex items-center justify-between gap-3 mb-4">
                                <label className="admin-label !mb-0">
                                    {locale === 'en' ? 'Linked Tech Items' : 'Tech ที่เชื่อมกับโปรเจกต์'}
                                </label>
                                <span className="text-[11px] text-[var(--text-muted)]">
                                    {locale === 'en'
                                        ? `${(project.linked_tech_items || []).length} selected`
                                        : `เลือกแล้ว ${(project.linked_tech_items || []).length} รายการ`}
                                </span>
                            </div>

                            {groupedTechItems.length === 0 ? (
                                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-[var(--text-muted)]">
                                    {locale === 'en'
                                        ? 'Add Tech Stack items first, then you can link them to projects here.'
                                        : 'เพิ่มรายการใน Tech Stack ก่อน แล้วจึงค่อยเชื่อมกับโปรเจกต์ในส่วนนี้'}
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    {groupedTechItems.map((group) => (
                                        <div key={group.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                                            <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-[var(--text-primary)]">
                                                <span>{group.icon}</span>
                                                <span>{locale === 'en' ? (group.category_en || group.category) : (group.category || group.category_en)}</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {group.items.map((item) => {
                                                    const isSelected = (project.linked_tech_items || []).includes(item)
                                                    return (
                                                        <button
                                                            key={`${group.id}-${item}`}
                                                            type="button"
                                                            onClick={() => handleLinkedTechToggle(index, item)}
                                                            className={`min-h-10 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                                                                isSelected
                                                                    ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)]/40 text-white shadow-[0_0_18px_rgba(99,102,241,0.16)]'
                                                                    : 'bg-white/5 border-white/10 text-[var(--text-secondary)] hover:text-white hover:border-[var(--accent-primary)]/30'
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
                            )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end">
                <button type="submit" disabled={loading} className="admin-button">
                    {loading ? 'กำลังบันทึก...' : 'บันทึกทั้งหมด'}
                </button>
            </div>
        </form>
    )
}
