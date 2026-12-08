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

const TONE_GLOWS = [
    { spotlight: 'rgba(56, 189, 248, 0.16)', border: 'rgba(56, 189, 248, 0.55)' },
    { spotlight: 'rgba(168, 85, 247, 0.16)', border: 'rgba(168, 85, 247, 0.55)' },
    { spotlight: 'rgba(16, 185, 129, 0.16)', border: 'rgba(52, 211, 153, 0.55)' },
    { spotlight: 'rgba(236, 72, 153, 0.15)', border: 'rgba(167, 139, 250, 0.55)' },
] as const

function StackCategoryIcon({ index }: { index: number }) {
    const slot = index % 4
    if (slot === 0) return <LayersIcon className="w-6 h-6 text-sky-300" />
    if (slot === 1) return <CpuIcon className="w-6 h-6 text-purple-300" />
    if (slot === 2) return <BoltIcon className="w-6 h-6 text-emerald-300" />
    return <WorkflowIcon className="w-6 h-6 text-pink-300" />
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

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                    {displayStack.map((category, index) => {
                        const categoryLabel = getLocalizedText(
                            locale,
                            category.category,
                            category.category_en
                        )

                        const glow = TONE_GLOWS[index % TONE_GLOWS.length]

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
                                    spotlightColor={glow.spotlight}
                                    borderGlowColor={glow.border}
                                    className={`glass-card tech-stack-card ${TONE_CLASSES[index % TONE_CLASSES.length]} group h-full`}
                                >
                                    <div className="tech-stack-card__inner">
                                        <div className="w-14 h-14 rounded-2xl bg-white/[0.06] border border-white/12 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                                            <StackCategoryIcon index={index} />
                                        </div>

                                        <h3 className="text-lg sm:text-xl font-bold text-white text-center text-balance">
                                            {categoryLabel}
                                        </h3>

                                        <div className="w-full mt-1 pt-2 flex flex-wrap justify-center gap-2">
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
                                                            <span className="px-1.5 py-0.5 rounded-full bg-indigo-500/25 border border-indigo-400/35 text-[10px] font-bold text-indigo-200 tabular-nums">
                                                                {linkedCount}
                                                            </span>
                                                        )}
                                                    </motion.button>
                                                )
                                            })}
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
