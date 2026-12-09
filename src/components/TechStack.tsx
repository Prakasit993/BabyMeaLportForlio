'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getProjectCategoryMeta, resolveProjectCategory } from '@/lib/project-categories'
import { DEFAULT_PROJECTS, DEFAULT_TECH_STACK } from '@/lib/default-data'
import { getLocalizedText } from '@/lib/format'
import SpotlightCard from '@/components/fx/SpotlightCard'
import {
    ArrowUpRightIcon,
    CategoryIcon,
    CloseIcon,
    CpuIcon,
    LayersIcon,
    WorkflowIcon,
    BoltIcon,
} from '@/components/Icons'
import type { Project, TechStack as TechStackType } from '@/lib/types'
import { useLanguage } from '@/lib/context/language-context'

interface TechStackProps {
    techStack: TechStackType[]
    projects: Project[]
}

const TONE_CLASSES = [
    'tech-stack-card--frontend',
    'tech-stack-card--backend',
    'tech-stack-card--ai',
    'tech-stack-card--infra',
] as const

const TONE_META = [
    {
        spotlight: 'rgba(56, 189, 248, 0.16)',
        border: 'rgba(56, 189, 248, 0.55)',
        iconBox: 'bg-sky-500/12 border-sky-400/25',
        badge: 'bg-sky-500/20 border-sky-400/35 text-sky-200',
        dot: 'bg-sky-400 shadow-[0_0_8px_#38bdf8]',
        subtitle: { th: 'หน้าบ้าน & ประสบการณ์ผู้ใช้', en: 'UI & Web Experience' },
    },
    {
        spotlight: 'rgba(168, 85, 247, 0.16)',
        border: 'rgba(168, 85, 247, 0.55)',
        iconBox: 'bg-purple-500/12 border-purple-400/25',
        badge: 'bg-purple-500/20 border-purple-400/35 text-purple-200',
        dot: 'bg-purple-400 shadow-[0_0_8px_#a855f7]',
        subtitle: { th: 'ฐานข้อมูล & ระบบหลังบ้าน', en: 'Database & Server Logic' },
    },
    {
        spotlight: 'rgba(16, 185, 129, 0.16)',
        border: 'rgba(52, 211, 153, 0.55)',
        iconBox: 'bg-emerald-500/12 border-emerald-400/25',
        badge: 'bg-emerald-500/20 border-emerald-400/35 text-emerald-200',
        dot: 'bg-emerald-400 shadow-[0_0_8px_#34d399]',
        subtitle: { th: 'ตัวช่วย AI & เชื่อมต่ออัตโนมัติ', en: 'AI Agents & Workflows' },
    },
    {
        spotlight: 'rgba(236, 72, 153, 0.15)',
        border: 'rgba(167, 139, 250, 0.55)',
        iconBox: 'bg-pink-500/12 border-pink-400/25',
        badge: 'bg-pink-500/20 border-pink-400/35 text-pink-200',
        dot: 'bg-pink-400 shadow-[0_0_8px_#f472b6]',
        subtitle: { th: 'โครงสร้างพื้นฐาน & เครื่องมือ', en: 'DevOps & Productivity' },
    },
] as const

function StackCategoryIcon({ index }: { index: number }) {
    const slot = index % 4
    if (slot === 0) return <LayersIcon className="w-5 h-5 text-sky-300" />
    if (slot === 1) return <CpuIcon className="w-5 h-5 text-purple-300" />
    if (slot === 2) return <BoltIcon className="w-5 h-5 text-emerald-300" />
    return <WorkflowIcon className="w-5 h-5 text-pink-300" />
}

export default function TechStack({ techStack, projects }: TechStackProps) {
    const { locale, t } = useLanguage()
    const displayStack = techStack.length > 0 ? techStack : DEFAULT_TECH_STACK
    const displayProjects = projects.length > 0 ? projects : DEFAULT_PROJECTS

    const [selectedTech, setSelectedTech] = useState<{
        item: string
        categoryLabel: string
        categoryIndex: number
    } | null>(null)
    const [activeRelatedIndex, setActiveRelatedIndex] = useState(0)

    // Pre-index linked projects per tech item for instant count badges and lookups
    const projectsByTech = useMemo(() => {
        const map = new Map<string, Project[]>()
        displayProjects.forEach((project) => {
            const linked = project.linked_tech_items || []
            linked.forEach((techItem) => {
                const existing = map.get(techItem) || []
                existing.push(project)
                map.set(techItem, existing)
            })
        })
        return map
    }, [displayProjects])

    const relatedProjects = useMemo(
        () => (selectedTech ? projectsByTech.get(selectedTech.item) || [] : []),
        [projectsByTech, selectedTech]
    )

    const currentRelatedProject = relatedProjects[activeRelatedIndex] || relatedProjects[0] || null

    const goToPreviousProject = () => {
        if (relatedProjects.length <= 1) return
        setActiveRelatedIndex((prev) => (prev - 1 + relatedProjects.length) % relatedProjects.length)
    }

    const goToNextProject = () => {
        if (relatedProjects.length <= 1) return
        setActiveRelatedIndex((prev) => (prev + 1) % relatedProjects.length)
    }

    // Modal keyboard handling (Escape, Left/Right arrows) & body scroll lock
    useEffect(() => {
        if (!selectedTech) return

        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setSelectedTech(null)
            } else if (event.key === 'ArrowLeft' && relatedProjects.length > 1) {
                setActiveRelatedIndex((prev) => (prev - 1 + relatedProjects.length) % relatedProjects.length)
            } else if (event.key === 'ArrowRight' && relatedProjects.length > 1) {
                setActiveRelatedIndex((prev) => (prev + 1) % relatedProjects.length)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.body.style.overflow = originalOverflow
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [selectedTech, relatedProjects.length])

    function openTechItem(item: string, categoryLabel: string, categoryIndex: number) {
        setSelectedTech({ item, categoryLabel, categoryIndex })
        setActiveRelatedIndex(0)
    }

    return (
        <section
            className="py-20 sm:py-28 bg-[var(--bg-secondary)]/65 relative overflow-hidden"
            id="tech-stack"
        >
            <div aria-hidden="true" className="fx-section-beam absolute top-0 left-0 right-0" />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 w-80 h-80 bg-cyan-500/[0.06] blur-[150px] rounded-full translate-x-1/2 translate-y-1/2"
            />

            <div className="container relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.55 }}
                    className="section-header"
                >
                    <div className="section-label">Tech Stack</div>
                    <h2 className="section-title">{t('tech.title')}</h2>
                    <p className="section-description">{t('tech.description')}</p>
                </motion.div>

                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                    {displayStack.map((category, index) => {
                        const categoryLabel = getLocalizedText(
                            locale,
                            category.category,
                            category.category_en
                        )

                        const tone = TONE_META[index % TONE_META.length]
                        const uniqueLinkedCount = new Set(
                            category.items.flatMap((item) =>
                                (projectsByTech.get(item) || []).map((project) => project.id)
                            )
                        ).size

                        return (
                            <motion.div
                                key={category.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.24) }}
                                className="h-full"
                            >
                                <SpotlightCard
                                    spotlightColor={tone.spotlight}
                                    borderGlowColor={tone.border}
                                    className={`glass-card tech-stack-card ${TONE_CLASSES[index % TONE_CLASSES.length]} group h-full`}
                                >
                                    <div className="tech-stack-card__inner">
                                        {/* Zone 1: Header */}
                                        <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/[0.07]">
                                            <div className="flex items-center gap-3.5 min-w-0">
                                                <div
                                                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform duration-300 ${tone.iconBox}`}
                                                >
                                                    <StackCategoryIcon index={index} />
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug truncate">
                                                        {categoryLabel}
                                                    </h3>
                                                    <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                                                        {tone.subtitle[locale]}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-semibold text-slate-300 tabular-nums shrink-0">
                                                {category.items.length}{' '}
                                                {locale === 'en' ? 'tools' : 'เครื่องมือ'}
                                            </span>
                                        </div>

                                        {/* Zone 2: Body Chips */}
                                        <div className="flex-1 py-4 flex flex-wrap content-start gap-2.5">
                                            {category.items.map((item) => {
                                                const linkedCount = projectsByTech.get(item)?.length || 0
                                                return (
                                                    <motion.button
                                                        key={item}
                                                        type="button"
                                                        whileHover={{ y: -2, scale: 1.03 }}
                                                        whileTap={{ scale: 0.96 }}
                                                        onClick={() => openTechItem(item, categoryLabel, index)}
                                                        className="tech-stack-card__item"
                                                    >
                                                        <span>{item}</span>
                                                        {linkedCount > 0 && (
                                                            <span
                                                                className={`px-1.5 py-0.5 rounded-full border text-[10px] font-bold tabular-nums leading-none ${tone.badge}`}
                                                            >
                                                                {linkedCount}
                                                            </span>
                                                        )}
                                                    </motion.button>
                                                )
                                            })}
                                        </div>

                                        {/* Zone 3: Footer */}
                                        <div className="pt-3.5 mt-auto border-t border-white/[0.06] flex items-center justify-between gap-2 text-[11.5px]">
                                            <span className="inline-flex items-center gap-2 text-[var(--text-muted)] font-medium">
                                                <span
                                                    aria-hidden="true"
                                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${tone.dot}`}
                                                />
                                                <span>
                                                    {uniqueLinkedCount > 0
                                                        ? locale === 'en'
                                                            ? `Linked to ${uniqueLinkedCount} project${uniqueLinkedCount === 1 ? '' : 's'}`
                                                            : `เชื่อมโยงกับ ${uniqueLinkedCount} ผลงาน`
                                                        : locale === 'en'
                                                          ? 'Production stack'
                                                          : 'ใช้งานในระบบจริง'}
                                                </span>
                                            </span>

                                            <span className="text-slate-400 group-hover:text-white transition-colors font-medium">
                                                {locale === 'en'
                                                    ? 'Click to inspect →'
                                                    : 'คลิกเพื่อดูผลงาน →'}
                                            </span>
                                        </div>
                                    </div>
                                </SpotlightCard>
                            </motion.div>
                        )
                    })}
                </div>
            </div>

            {/* Linked Projects Modal */}
            <AnimatePresence>
                {selectedTech && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[120] bg-[#050817]/80 backdrop-blur-md flex items-center justify-center p-4"
                        onClick={() => setSelectedTech(null)}
                    >
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="tech-modal-title"
                            initial={{ opacity: 0, y: 18, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 12, scale: 0.97 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className="w-full max-w-2xl rounded-3xl border border-white/15 bg-[#0e1229] shadow-[0_28px_80px_rgba(0,0,0,0.65)] p-6 sm:p-7"
                            onClick={(event) => event.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div className="flex items-start justify-between gap-4 mb-5">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/12 flex items-center justify-center shrink-0">
                                        <StackCategoryIcon index={selectedTech.categoryIndex} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-tertiary)] mb-1">
                                            {selectedTech.categoryLabel}
                                        </p>
                                        <h3
                                            id="tech-modal-title"
                                            className="text-2xl font-extrabold tracking-tight text-white"
                                        >
                                            {selectedTech.item}
                                        </h3>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedTech(null)}
                                    aria-label={locale === 'en' ? 'Close modal' : 'ปิดหน้าต่าง'}
                                    className="min-h-[42px] min-w-[42px] rounded-xl bg-white/[0.06] border border-white/10 text-[var(--text-secondary)] hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <CloseIcon className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Count + Pagination Controls */}
                            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 mb-5 flex flex-wrap items-center justify-between gap-3">
                                <span className="text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
                                    {locale === 'en'
                                        ? `${relatedProjects.length} featured project${relatedProjects.length === 1 ? '' : 's'} using ${selectedTech.item}`
                                        : `พบ ${relatedProjects.length} ผลงานที่ใช้งาน ${selectedTech.item}`}
                                </span>

                                {relatedProjects.length > 1 && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={goToPreviousProject}
                                            className="min-h-[36px] px-3 rounded-lg bg-white/[0.06] border border-white/10 text-xs font-semibold text-slate-200 hover:bg-white/12 transition-colors cursor-pointer"
                                        >
                                            {locale === 'en' ? 'Prev' : 'ก่อนหน้า'}
                                        </button>
                                        <span className="text-xs font-semibold text-slate-300 tabular-nums min-w-[46px] text-center">
                                            {activeRelatedIndex + 1} / {relatedProjects.length}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={goToNextProject}
                                            className="min-h-[36px] px-3 rounded-lg bg-white/[0.06] border border-white/10 text-xs font-semibold text-slate-200 hover:bg-white/12 transition-colors cursor-pointer"
                                        >
                                            {locale === 'en' ? 'Next' : 'ถัดไป'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Related Project Body */}
                            {relatedProjects.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-5 py-7 text-center">
                                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                        {locale === 'en'
                                            ? `Used in production systems (${selectedTech.item}). No public case study linked yet.`
                                            : `ใช้งาน ${selectedTech.item} ในระบบโปรดักชันจริง (ยังไม่ได้ผูกกรณีศึกษาสาธารณะ)`}
                                    </p>
                                </div>
                            ) : currentRelatedProject ? (
                                <div className="space-y-4">
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={currentRelatedProject.id}
                                            initial={{ opacity: 0, x: 14 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -14 }}
                                            transition={{ duration: 0.18, ease: 'easeOut' }}
                                            className="rounded-2xl border border-white/10 bg-white/[0.035] p-5"
                                        >
                                            {(() => {
                                                const cat = resolveProjectCategory(currentRelatedProject)
                                                const categoryMeta = getProjectCategoryMeta(cat, locale)
                                                return (
                                                    <>
                                                        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                                                            <div>
                                                                <h4 className="text-lg font-bold text-white">
                                                                    {getLocalizedText(
                                                                        locale,
                                                                        currentRelatedProject.title,
                                                                        currentRelatedProject.title_en
                                                                    )}
                                                                </h4>
                                                                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                                                                    {getLocalizedText(
                                                                        locale,
                                                                        currentRelatedProject.subtitle,
                                                                        currentRelatedProject.subtitle_en
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-semibold text-slate-300">
                                                                <CategoryIcon category={cat} className="w-3.5 h-3.5 text-[var(--accent-tertiary)]" />
                                                                <span>{categoryMeta.label}</span>
                                                            </span>
                                                        </div>

                                                        {currentRelatedProject.link_url ? (
                                                            <a
                                                                href={currentRelatedProject.link_url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/35 text-sm font-semibold text-indigo-200 hover:text-white transition-colors"
                                                            >
                                                                <span>{locale === 'en' ? 'Open live project' : 'เปิดดูโปรเจกต์'}</span>
                                                                <ArrowUpRightIcon className="w-4 h-4" />
                                                            </a>
                                                        ) : (
                                                            <p className="text-xs text-[var(--text-muted)]">
                                                                {locale === 'en'
                                                                    ? 'Private / internal architecture (no public link).'
                                                                    : 'ระบบภายในองค์กร (ไม่มีลิงก์สาธารณะ)'}
                                                            </p>
                                                        )}
                                                    </>
                                                )
                                            })()}
                                        </motion.div>
                                    </AnimatePresence>

                                    {relatedProjects.length > 1 && (
                                        <div className="flex items-center justify-center gap-2 pt-1">
                                            {relatedProjects.map((project, idx) => (
                                                <button
                                                    key={project.id}
                                                    type="button"
                                                    onClick={() => setActiveRelatedIndex(idx)}
                                                    aria-label={`${locale === 'en' ? 'View project' : 'ดูโปรเจกต์'} ${idx + 1}`}
                                                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                                                        idx === activeRelatedIndex
                                                            ? 'w-7 bg-[var(--accent-primary)]'
                                                            : 'w-2.5 bg-white/20 hover:bg-white/40'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : null}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    )
}
