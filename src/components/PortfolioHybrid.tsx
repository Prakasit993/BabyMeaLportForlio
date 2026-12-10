'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage } from '@/lib/context/language-context'
import {
    PROJECT_CATEGORY_OPTIONS,
    getProjectCategoryMeta,
    resolveProjectCategory,
} from '@/lib/project-categories'
import { DEFAULT_PROJECTS } from '@/lib/default-data'
import { getLocalizedText } from '@/lib/format'
import { parseProjectDescription } from '@/lib/project-description'
import {
    expandRawTechTags,
    extractImpactHighlights,
    getBusinessValueChips,
    getHrRoleSummary,
    getTechnicalArchitectureLayers,
    type AudienceMode,
} from '@/lib/project-audience'
import SpotlightCard from '@/components/fx/SpotlightCard'
import SmartProjectMedia from '@/components/SmartProjectMedia'
import {
    ArrowUpRightIcon,
    BriefcaseIcon,
    CategoryIcon,
    CheckIcon,
    CloseIcon,
    CpuIcon,
    EyeIcon,
    LayersIcon,
    TrendUpIcon,
    UserIcon,
} from '@/components/Icons'
import type { Project, ProjectCategory } from '@/lib/types'

interface PortfolioHybridProps {
    projects: Project[]
}

type PortfolioFilter = 'all' | ProjectCategory

const INITIAL_VISIBLE_PROJECTS = 6

export default function PortfolioHybrid({ projects }: PortfolioHybridProps) {
    const { locale, t } = useLanguage()
    const [activeCategory, setActiveCategory] = useState<PortfolioFilter>('all')
    const [audienceMode, setAudienceMode] = useState<AudienceMode>('balanced')
    const [selectedProject, setSelectedProject] = useState<Project | null>(null)
    const [showAllProjects, setShowAllProjects] = useState(false)

    const displayProjects = useMemo(
        () =>
            (projects.length > 0 ? projects : DEFAULT_PROJECTS).map((project, index) => ({
                ...project,
                id: project.id || `project-${index + 1}`,
                tags: project.tags || [],
                category: resolveProjectCategory(project),
            })),
        [projects]
    )

    const categoryCounts = useMemo(() => {
        const counts: Record<ProjectCategory, number> = {
            web_app: 0,
            dashboard: 0,
            ai_agent: 0,
            automation: 0,
        }
        displayProjects.forEach((project) => {
            counts[resolveProjectCategory(project)] += 1
        })
        return counts
    }, [displayProjects])

    // Only offer categories that actually have projects, so no card or pill reads "0 items".
    const visibleCategories = useMemo(
        () => PROJECT_CATEGORY_OPTIONS.filter((category) => categoryCounts[category] > 0),
        [categoryCounts]
    )
    const showCategoryFilter = visibleCategories.length > 1
    const categoryGridCols =
        visibleCategories.length >= 4
            ? 'sm:grid-cols-2 xl:grid-cols-4'
            : visibleCategories.length === 3
              ? 'sm:grid-cols-3'
              : 'sm:grid-cols-2'

    const filteredProjects = useMemo(
        () =>
            activeCategory === 'all'
                ? displayProjects
                : displayProjects.filter(
                      (project) => resolveProjectCategory(project) === activeCategory
                  ),
        [activeCategory, displayProjects]
    )

    // Keep the section scannable: show the first few cards, the rest on request.
    const visibleProjects = showAllProjects
        ? filteredProjects
        : filteredProjects.slice(0, INITIAL_VISIBLE_PROJECTS)
    const hiddenProjectCount = filteredProjects.length - visibleProjects.length

    // Case Study Modal: Escape key & body scroll lock
    useEffect(() => {
        if (!selectedProject) return
        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setSelectedProject(null)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.body.style.overflow = originalOverflow
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [selectedProject])

    const toggleCategoryCard = (category: ProjectCategory) => {
        setActiveCategory((prev) => (prev === category ? 'all' : category))
    }

    const allFilterLabel = locale === 'en' ? 'All Work' : 'ทั้งหมด'

    const audienceOptions: {
        id: AudienceMode
        label: string
        hint: string
        icon: React.ReactNode
    }[] =
        locale === 'en'
            ? [
                  {
                      id: 'balanced',
                      label: 'Balanced',
                      hint: 'Business impact upfront with core tech tags.',
                      icon: <LayersIcon className="w-4 h-4" />,
                  },
                  {
                      id: 'hr',
                      label: 'HR / Business',
                      hint: 'Plain-language outcomes & value — zero tech jargon.',
                      icon: <BriefcaseIcon className="w-4 h-4" />,
                  },
                  {
                      id: 'it',
                      label: 'IT / Tech',
                      hint: 'Architecture layers (UI, DB, Automation, API) & exact stack.',
                      icon: <CpuIcon className="w-4 h-4" />,
                  },
              ]
            : [
                  {
                      id: 'balanced',
                      label: 'สมดุล',
                      hint: 'แสดงผลลัพธ์ธุรกิจคู่กับเทคโนโลยีที่ใช้',
                      icon: <LayersIcon className="w-4 h-4" />,
                  },
                  {
                      id: 'hr',
                      label: 'สำหรับ HR / ธุรกิจ',
                      hint: 'สรุปภาษาธุรกิจ เน้นปัญหาและผลลัพธ์ ไม่ใช้ศัพท์เทคนิค',
                      icon: <BriefcaseIcon className="w-4 h-4" />,
                  },
                  {
                      id: 'it',
                      label: 'สำหรับสาย IT',
                      hint: 'แสดงชั้นสถาปัตยกรรม (UI, DB, Automation, API) และ Tech Stack',
                      icon: <CpuIcon className="w-4 h-4" />,
                  },
              ]

    const activeAudienceMeta =
        audienceOptions.find((opt) => opt.id === audienceMode) || audienceOptions[0]

    return (
        <section className="py-20 sm:py-28 relative overflow-hidden" id="portfolio">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-0 w-72 h-72 bg-violet-500/10 blur-[120px] rounded-full -translate-x-1/2"
            />

            <div className="container relative z-10">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.55 }}
                    className="section-header"
                >
                    <div className="section-label">{t('portfolio.label')}</div>
                    <h2 className="section-title">{t('portfolio.title')}</h2>
                    <p className="section-description">{t('portfolio.description')}</p>
                </motion.div>

                {/* Interactive Category Overview Cards (Click to Filter) */}
                <div
                    className={`grid grid-cols-1 ${categoryGridCols} gap-4 sm:gap-5 mb-8 ${
                        showCategoryFilter ? '' : 'hidden'
                    }`}
                >
                    {visibleCategories.map((category) => {
                        const meta = getProjectCategoryMeta(category, locale)
                        const count = categoryCounts[category]
                        const isSelected = activeCategory === category

                        return (
                            <button
                                key={category}
                                type="button"
                                onClick={() => toggleCategoryCard(category)}
                                aria-pressed={isSelected}
                                className={`group text-left rounded-2xl p-5 sm:p-6 border transition-all duration-200 cursor-pointer flex flex-col h-full relative overflow-hidden ${
                                    isSelected
                                        ? 'bg-indigo-500/[0.14] border-indigo-400/55 shadow-[0_14px_36px_rgba(99,102,241,0.22)] -translate-y-0.5'
                                        : 'bg-white/[0.035] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.055]'
                                }`}
                            >
                                <div
                                    aria-hidden="true"
                                    className={`absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent transition-opacity ${
                                        isSelected ? 'opacity-100' : 'opacity-40 group-hover:opacity-80'
                                    }`}
                                />

                                <div className="flex items-center justify-between gap-3 mb-4">
                                    <div
                                        className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors ${
                                            isSelected
                                                ? 'bg-indigo-500/25 border-indigo-400/40 text-white'
                                                : 'bg-white/[0.06] border-white/10 text-indigo-300 group-hover:text-white'
                                        }`}
                                    >
                                        <CategoryIcon category={category} className="w-5 h-5" />
                                    </div>

                                    <span className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-semibold text-slate-300 tabular-nums">
                                        {count} {locale === 'en' ? (count === 1 ? 'item' : 'items') : 'รายการ'}
                                    </span>
                                </div>

                                <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                                    {meta.label}
                                </h3>

                                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                                    {meta.description}
                                </p>

                                <div className="mt-auto pt-3 border-t border-white/[0.08] text-xs font-medium text-[var(--accent-tertiary)] leading-relaxed">
                                    {meta.capability}
                                </div>
                            </button>
                        )
                    })}
                </div>

                {/* Controls Bar: Audience Reading Mode (HR vs IT) + Category Filter Pills */}
                <div className="mb-10 space-y-5">
                    {/* Dual-Audience Reading Mode Switcher */}
                    <div className="flex flex-col items-center gap-2.5">
                        <div
                            role="group"
                            aria-label={locale === 'en' ? 'Reading perspective' : 'เลือกมุมมองการอ่าน'}
                            className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-[#0d1128]/90 border border-white/12 shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
                        >
                            {audienceOptions.map((option) => {
                                const isActive = audienceMode === option.id
                                return (
                                    <button
                                        key={option.id}
                                        type="button"
                                        onClick={() => setAudienceMode(option.id)}
                                        aria-pressed={isActive}
                                        className={`relative min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                                            isActive
                                                ? 'text-white'
                                                : 'text-[var(--text-secondary)] hover:text-white'
                                        }`}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId="portfolio-audience-pill"
                                                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                                                className={`absolute inset-0 rounded-xl border -z-10 ${
                                                    option.id === 'hr'
                                                        ? 'bg-emerald-500/25 border-emerald-400/45 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                                        : option.id === 'it'
                                                          ? 'bg-cyan-500/20 border-cyan-400/45 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                                                          : 'bg-indigo-500/30 border-indigo-400/50 shadow-[0_0_20px_rgba(99,102,241,0.22)]'
                                                }`}
                                            />
                                        )}
                                        {option.icon}
                                        <span>{option.label}</span>
                                    </button>
                                )
                            })}
                        </div>

                        <p className="text-xs sm:text-sm text-[var(--text-muted)] text-center max-w-2xl px-2">
                            {activeAudienceMeta.hint}
                        </p>
                    </div>

                    {/* Synced Category Filter Pills */}
                    <div
                        className={`flex flex-wrap items-center justify-center gap-2 ${
                            showCategoryFilter ? '' : 'hidden'
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => setActiveCategory('all')}
                            aria-pressed={activeCategory === 'all'}
                            className={`relative min-h-[38px] px-4 py-1.5 rounded-full border text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
                                activeCategory === 'all'
                                    ? 'border-indigo-400/50 text-white'
                                    : 'bg-white/[0.04] border-white/10 text-[var(--text-secondary)] hover:text-white hover:border-white/25'
                            }`}
                        >
                            {activeCategory === 'all' && (
                                <motion.span
                                    layoutId="portfolio-active-filter"
                                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                    className="absolute inset-0 rounded-full bg-[var(--accent-primary)] shadow-lg shadow-indigo-500/30 -z-10"
                                />
                            )}
                            <span>{allFilterLabel}</span>
                            <span className="px-1.5 py-0.5 rounded-full bg-black/25 text-[11px] tabular-nums">
                                {displayProjects.length}
                            </span>
                        </button>

                        {visibleCategories.map((category) => {
                            const meta = getProjectCategoryMeta(category, locale)
                            const isSelected = activeCategory === category
                            return (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => setActiveCategory(category)}
                                    aria-pressed={isSelected}
                                    className={`relative min-h-[38px] px-4 py-1.5 rounded-full border text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
                                        isSelected
                                            ? 'border-indigo-400/50 text-white'
                                            : 'bg-white/[0.04] border-white/10 text-[var(--text-secondary)] hover:text-white hover:border-white/25'
                                    }`}
                                >
                                    {isSelected && (
                                        <motion.span
                                            layoutId="portfolio-active-filter"
                                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                            className="absolute inset-0 rounded-full bg-[var(--accent-primary)] shadow-lg shadow-indigo-500/30 -z-10"
                                        />
                                    )}
                                    <CategoryIcon category={category} className="w-4 h-4" />
                                    <span>{meta.label}</span>
                                    <span className="px-1.5 py-0.5 rounded-full bg-black/25 text-[11px] tabular-nums">
                                        {categoryCounts[category]}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Screen-reader announcement for filter/mode updates */}
                <p className="sr-only" aria-live="polite">
                    {locale === 'en'
                        ? `Showing ${filteredProjects.length} project(s) in ${activeAudienceMeta.label}`
                        : `แสดงผลงาน ${filteredProjects.length} รายการ ใน${activeAudienceMeta.label}`}
                </p>

                {/* Project Grid */}
                {filteredProjects.length === 0 ? (
                    <div className="glass-card max-w-2xl mx-auto p-10 text-center">
                        <p className="text-[var(--text-secondary)] mb-4">
                            {locale === 'en'
                                ? 'No projects in this category yet.'
                                : 'ยังไม่มีผลงานในหมวดนี้ในขณะนี้'}
                        </p>
                        <button
                            type="button"
                            onClick={() => setActiveCategory('all')}
                            className="min-h-[40px] px-5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
                        >
                            {locale === 'en' ? 'Show all projects' : 'ดูผลงานทั้งหมด'}
                        </button>
                    </div>
                ) : (
                    <motion.div
                        layout
                        className="max-w-5xl mx-auto flex flex-col gap-6 lg:gap-7"
                    >
                        <AnimatePresence mode="popLayout">
                            {visibleProjects.map((project, idx) => {
                                const projectCategory = resolveProjectCategory(project)
                                const categoryMeta = getProjectCategoryMeta(projectCategory, locale)
                                const title = getLocalizedText(locale, project.title, project.title_en, 'Project')
                                const subtitle = getLocalizedText(locale, project.subtitle, project.subtitle_en)
                                const rawDescription = getLocalizedText(
                                    locale,
                                    project.description,
                                    project.description_en
                                )
                                const parsedSections = parseProjectDescription(rawDescription, locale)
                                const impactHighlights = extractImpactHighlights(parsedSections, 3)
                                const businessChips = getBusinessValueChips(project, locale, 4)
                                const techTags = expandRawTechTags(project)
                                const archLayers = getTechnicalArchitectureLayers(project, locale)
                                const hrRoleSummary = getHrRoleSummary(projectCategory, locale)
                                const hasMedia = Boolean(project.video_url || project.image_url)

                                // Promote Impact to the top KPI banner, so body only needs Problem + Solution
                                const bodySections =
                                    impactHighlights.length > 0
                                        ? parsedSections.filter((s) => s.def.key !== 'impact')
                                        : parsedSections

                                return (
                                    <motion.article
                                        key={project.id}
                                        layout
                                        initial={{ opacity: 0, y: 20, scale: 0.98 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.97 }}
                                        transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
                                    >
                                        <SpotlightCard
                                            enableTilt={false}
                                            spotlightColor={
                                                audienceMode === 'hr'
                                                    ? 'rgba(16, 185, 129, 0.14)'
                                                    : audienceMode === 'it'
                                                      ? 'rgba(34, 211, 238, 0.15)'
                                                      : 'rgba(99, 102, 241, 0.15)'
                                            }
                                            borderGlowColor={
                                                audienceMode === 'hr'
                                                    ? 'rgba(52, 211, 153, 0.5)'
                                                    : 'rgba(34, 211, 238, 0.5)'
                                            }
                                            className="glass-card group p-5 sm:p-6 lg:p-7"
                                        >
                                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                                                {/* Left Column: Full-Size Smart Device Showcase */}
                                                <div
                                                    className={
                                                        hasMedia
                                                            ? 'lg:col-span-5 flex flex-col'
                                                            : 'lg:col-span-4 flex flex-col'
                                                    }
                                                >
                                                    <SmartProjectMedia
                                                        project={project}
                                                        category={projectCategory}
                                                        categoryLabel={categoryMeta.label}
                                                        title={title}
                                                        variant="card"
                                                        onOpenFull={() => setSelectedProject(project)}
                                                    />
                                                </div>

                                                {/* Right Column: Spacious Dual-Audience Story (HR + IT) */}
                                                <div
                                                    className={`${
                                                        hasMedia ? 'lg:col-span-7' : 'lg:col-span-8'
                                                    } flex flex-col justify-between min-w-0`}
                                                >
                                                    <div>
                                                        {/* Clean Meta Row */}
                                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-semibold text-slate-200">
                                                                <CategoryIcon
                                                                    category={projectCategory}
                                                                    className="w-3.5 h-3.5 text-[var(--accent-tertiary)]"
                                                                />
                                                                <span>{categoryMeta.label}</span>
                                                            </span>

                                                            {project.link_url ? (
                                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-xs font-semibold text-emerald-300">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                                                                    <span>{locale === 'en' ? 'Live System' : 'ใช้งานจริง'}</span>
                                                                </span>
                                                            ) : (
                                                                <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-[var(--text-muted)]">
                                                                    {locale === 'en' ? 'Internal Case' : 'ระบบภายใน'}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Title & Subtitle */}
                                                        <div className="mb-4">
                                                            <h3 className="text-xl sm:text-2xl font-extrabold text-white group-hover:text-indigo-300 transition-colors tracking-tight leading-snug mb-1">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setSelectedProject(project)}
                                                                    className="text-left hover:underline underline-offset-4 cursor-pointer"
                                                                >
                                                                    {title}
                                                                </button>
                                                            </h3>
                                                            {audienceMode === 'hr' ? (
                                                                <p className="text-xs sm:text-sm font-medium text-emerald-300/95 leading-relaxed">
                                                                    {hrRoleSummary}
                                                                </p>
                                                            ) : (
                                                                subtitle && (
                                                                    <p className="text-xs sm:text-sm font-semibold tracking-wide text-[var(--accent-tertiary)]">
                                                                        {subtitle}
                                                                    </p>
                                                                )
                                                            )}
                                                        </div>

                                                        {/* Hero Measurable Impact Strip */}
                                                        {impactHighlights.length > 0 && (
                                                            <div className="mb-4 rounded-xl bg-emerald-500/[0.09] border border-emerald-400/25 p-3.5 sm:p-4 space-y-2">
                                                                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                                                                    <TrendUpIcon className="w-3.5 h-3.5 shrink-0" />
                                                                    <span>
                                                                        {audienceMode === 'it'
                                                                            ? locale === 'en'
                                                                                ? 'SLA & Metrics'
                                                                                : 'ผลลัพธ์เชิงระบบ / SLA'
                                                                            : locale === 'en'
                                                                              ? 'Key Impact'
                                                                              : 'ผลลัพธ์'}
                                                                    </span>
                                                                </div>
                                                                <ul className="space-y-1.5">
                                                                    {impactHighlights.map((point, pIdx) => (
                                                                        <li
                                                                            key={pIdx}
                                                                            className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-emerald-100 leading-relaxed"
                                                                        >
                                                                            <CheckIcon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                                                            <span>{point}</span>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}

                                                        {/* Structured Problem -> Solution Block (More room, less truncation!) */}
                                                        <div className="w-full rounded-xl border border-white/[0.08] bg-white/[0.025] overflow-hidden divide-y divide-white/[0.06] mb-4">
                                                            {bodySections.length === 0 ? (
                                                                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed p-4 line-clamp-4">
                                                                    {rawDescription}
                                                                </p>
                                                            ) : (
                                                                bodySections.map((section, sectionIdx) => {
                                                                    const sectionTitle =
                                                                        audienceMode === 'hr'
                                                                            ? section.def.hrLabel
                                                                            : audienceMode === 'it'
                                                                              ? section.def.itLabel
                                                                              : section.def.label

                                                                    return (
                                                                        <div
                                                                            key={sectionIdx}
                                                                            className={`flex items-start gap-3 px-4 py-3 bg-gradient-to-r ${section.def.accent}`}
                                                                        >
                                                                            <span
                                                                                className={`shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-bold mt-0.5 ${section.def.badge}`}
                                                                            >
                                                                                {section.def.step}
                                                                            </span>
                                                                            <div className="flex-1 min-w-0">
                                                                                <p className="text-xs font-bold tracking-wide text-slate-200 mb-0.5">
                                                                                    {sectionTitle}
                                                                                </p>
                                                                                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                                                                                    {section.body}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    )
                                                                })
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Bottom Capability / Tech Matrix + Action Row */}
                                                    <div className="pt-4 border-t border-white/[0.08] flex flex-col gap-4">
                                                        {audienceMode === 'hr' ? (
                                                            <div>
                                                                <p className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">
                                                                    {locale === 'en'
                                                                        ? 'What this delivers for the team:'
                                                                        : 'ระบบนี้ช่วยธุรกิจอย่างไร:'}
                                                                </p>
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {businessChips.map((chip) => (
                                                                        <span
                                                                            key={chip}
                                                                            className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-400/20 text-xs font-medium text-emerald-200"
                                                                        >
                                                                            {chip}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        ) : audienceMode === 'it' ? (
                                                            <div className="space-y-2">
                                                                {archLayers.map((layer) => (
                                                                    <div
                                                                        key={layer.layerLabel}
                                                                        className="flex flex-wrap items-center gap-1.5 text-xs"
                                                                    >
                                                                        <span className="font-semibold text-cyan-300 shrink-0">
                                                                            {layer.layerLabel}:
                                                                        </span>
                                                                        {layer.items.map((tech) => (
                                                                            <span
                                                                                key={tech}
                                                                                className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 font-mono text-[11px] text-slate-200"
                                                                            >
                                                                                {tech}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div className="space-y-2">
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {businessChips.slice(0, 3).map((chip) => (
                                                                        <span
                                                                            key={chip}
                                                                            className="px-2.5 py-1 rounded-lg bg-indigo-500/12 border border-indigo-400/25 text-xs font-medium text-indigo-200"
                                                                        >
                                                                            {chip}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {techTags.slice(0, 7).map((tag) => (
                                                                        <span
                                                                            key={tag}
                                                                            className="px-2.5 py-0.5 rounded-md bg-white/[0.045] border border-white/[0.08] text-[11px] font-mono text-slate-300"
                                                                        >
                                                                            {tag}
                                                                        </span>
                                                                    ))}
                                                                    {techTags.length > 7 && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setSelectedProject(project)}
                                                                            className="px-2 py-0.5 rounded-md bg-white/[0.07] text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
                                                                        >
                                                                            +{techTags.length - 7}
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Action Row */}
                                                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelectedProject(project)}
                                                                className="min-h-[42px] px-4 py-2 rounded-xl border bg-white/[0.06] hover:bg-white/12 border-white/12 text-xs sm:text-sm font-semibold text-slate-100 whitespace-nowrap inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                                            >
                                                                <EyeIcon className="w-4 h-4 shrink-0" />
                                                                <span>
                                                                    {locale === 'en'
                                                                        ? 'Case Study'
                                                                        : 'อ่านสรุปเต็ม'}
                                                                </span>
                                                            </button>

                                                            {project.link_url && (
                                                                <a
                                                                    href={project.link_url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="min-h-[42px] px-5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/35 text-xs sm:text-sm font-semibold whitespace-nowrap text-indigo-100 hover:text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                                                                >
                                                                    <span>{t('portfolio.view_details')}</span>
                                                                    <ArrowUpRightIcon className="w-4 h-4 shrink-0" />
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </SpotlightCard>
                                    </motion.article>
                                )
                            })}
                        </AnimatePresence>

                        {filteredProjects.length > INITIAL_VISIBLE_PROJECTS && (
                            <div className="flex justify-center pt-1">
                                <button
                                    type="button"
                                    onClick={() => setShowAllProjects((prev) => !prev)}
                                    aria-expanded={showAllProjects}
                                    className="min-h-[44px] px-6 py-2.5 rounded-xl border bg-white/[0.06] hover:bg-white/12 border-white/12 text-sm font-semibold text-slate-100 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                >
                                    {showAllProjects
                                        ? locale === 'en'
                                            ? 'Show fewer'
                                            : 'ย่อรายการ'
                                        : locale === 'en'
                                          ? `Show ${hiddenProjectCount} more`
                                          : `ดูผลงานอีก ${hiddenProjectCount} รายการ`}
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </div>

            {/* Dual-Audience Case Study Quick-View Modal */}
            <AnimatePresence>
                {selectedProject && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[130] bg-[#040714]/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
                        onClick={() => setSelectedProject(null)}
                    >
                        {(() => {
                            const cat = resolveProjectCategory(selectedProject)
                            const catMeta = getProjectCategoryMeta(cat, locale)
                            const title = getLocalizedText(
                                locale,
                                selectedProject.title,
                                selectedProject.title_en
                            )
                            const subtitle = getLocalizedText(
                                locale,
                                selectedProject.subtitle,
                                selectedProject.subtitle_en
                            )
                            const rawDesc = getLocalizedText(
                                locale,
                                selectedProject.description,
                                selectedProject.description_en
                            )
                            const sections = parseProjectDescription(rawDesc, locale)
                            const businessChips = getBusinessValueChips(selectedProject, locale, 5)
                            const archLayers = getTechnicalArchitectureLayers(selectedProject, locale)
                            const hrSummary = getHrRoleSummary(cat, locale)

                            return (
                                <motion.div
                                    role="dialog"
                                    aria-modal="true"
                                    aria-labelledby="case-study-modal-title"
                                    initial={{ opacity: 0, y: 18, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 12, scale: 0.97 }}
                                    transition={{ duration: 0.22, ease: 'easeOut' }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-full max-w-4xl max-h-[90dvh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0c1026] shadow-[0_32px_90px_rgba(0,0,0,0.7)] p-5 sm:p-8 my-auto"
                                >
                                    {/* Modal Header */}
                                    <div className="flex items-start justify-between gap-4 mb-5">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-semibold text-slate-200">
                                                    <CategoryIcon
                                                        category={cat}
                                                        className="w-3.5 h-3.5 text-[var(--accent-tertiary)]"
                                                    />
                                                    <span>{catMeta.label}</span>
                                                </span>
                                                <span className="text-xs font-medium text-[var(--text-muted)]">
                                                    {locale === 'en'
                                                        ? 'Case Study · Business & Technical View'
                                                        : 'กรณีศึกษาฉบับเต็ม · อ่านเข้าใจทั้ง HR และ IT'}
                                                </span>
                                            </div>
                                            <h3
                                                id="case-study-modal-title"
                                                className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight"
                                            >
                                                {title}
                                            </h3>
                                            {subtitle && (
                                                <p className="text-sm font-semibold text-[var(--accent-tertiary)] mt-1">
                                                    {subtitle}
                                                </p>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedProject(null)}
                                            aria-label={locale === 'en' ? 'Close case study' : 'ปิดหน้าต่าง'}
                                            className="min-h-[42px] min-w-[42px] rounded-xl bg-white/[0.06] border border-white/12 text-slate-300 hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                        >
                                            <CloseIcon className="w-5 h-5" />
                                        </button>
                                    </div>

                                    {/* Full Media Preview (Auto Phone or Browser Frame with Controls) */}
                                    {(selectedProject.video_url || selectedProject.image_url) && (
                                        <div className="mb-6">
                                            <SmartProjectMedia
                                                project={selectedProject}
                                                category={cat}
                                                categoryLabel={catMeta.label}
                                                title={title}
                                                variant="modal"
                                            />
                                        </div>
                                    )}

                                    {/* Dual Perspective Comparison Cards (HR vs IT Side by Side) */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                        {/* Left: HR / Business Summary */}
                                        <div className="rounded-2xl bg-emerald-500/[0.07] border border-emerald-400/25 p-5 space-y-3">
                                            <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wider">
                                                <UserIcon className="w-4 h-4" />
                                                <span>
                                                    {locale === 'en'
                                                        ? 'For HR & Business Leaders'
                                                        : 'สรุปสำหรับ HR / ผู้บริหาร (ไม่ใช้ศัพท์ยาก)'}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-200 leading-relaxed">
                                                {hrSummary}
                                            </p>
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {businessChips.map((chip) => (
                                                    <span
                                                        key={chip}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/25 text-xs font-medium text-emerald-100"
                                                    >
                                                        <CheckIcon className="w-3 h-3 text-emerald-300 shrink-0" />
                                                        <span>{chip}</span>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Right: IT / Engineering Architecture */}
                                        <div className="rounded-2xl bg-cyan-500/[0.06] border border-cyan-400/25 p-5 space-y-3">
                                            <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase tracking-wider">
                                                <CpuIcon className="w-4 h-4" />
                                                <span>
                                                    {locale === 'en'
                                                        ? 'For IT Leads & Engineers'
                                                        : 'สเปกสำหรับสาย IT / Tech Lead'}
                                                </span>
                                            </div>
                                            <div className="space-y-2.5">
                                                {archLayers.map((layer) => (
                                                    <div key={layer.layerLabel} className="space-y-1">
                                                        <p className="text-[11px] font-bold text-slate-300">
                                                            {layer.layerLabel}
                                                        </p>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {layer.items.map((tech) => (
                                                                <span
                                                                    key={tech}
                                                                    className="px-2.5 py-0.5 rounded-md bg-white/[0.07] border border-white/12 font-mono text-xs text-cyan-100"
                                                                >
                                                                    {tech}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Full Un-Truncated Problem / Solution / Measurable Impact */}
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden divide-y divide-white/[0.08] mb-6">
                                        {sections.length === 0 ? (
                                            <p className="p-5 text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                                                {rawDesc}
                                            </p>
                                        ) : (
                                            sections.map((sec, idx) => (
                                                <div
                                                    key={idx}
                                                    className={`flex items-start gap-4 p-5 bg-gradient-to-r ${sec.def.accent}`}
                                                >
                                                    <span
                                                        className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold mt-0.5 ${sec.def.badge}`}
                                                    >
                                                        {sec.def.step}
                                                    </span>
                                                    <div className="flex-1 min-w-0 space-y-2">
                                                        <p className="text-xs font-bold uppercase tracking-wider text-white">
                                                            {sec.def.hrLabel}{' '}
                                                            <span className="text-[var(--text-muted)] font-normal normal-case">
                                                                ({sec.def.itLabel})
                                                            </span>
                                                        </p>
                                                        {sec.cleanPoints.length > 1 ? (
                                                            <ul className="space-y-1.5">
                                                                {sec.cleanPoints.map((pt, pIdx) => (
                                                                    <li
                                                                        key={pIdx}
                                                                        className="flex items-start gap-2 text-sm text-[var(--text-secondary)] leading-relaxed"
                                                                    >
                                                                        <CheckIcon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                                                        <span>{pt}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        ) : (
                                                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                                                {sec.body}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    {/* Modal Footer CTAs */}
                                    <div className="flex flex-wrap items-center justify-end gap-3">
                                        <a
                                            href="#contact"
                                            onClick={() => setSelectedProject(null)}
                                            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-white/12 text-sm font-semibold text-white transition-colors inline-flex items-center justify-center"
                                        >
                                            {locale === 'en'
                                                ? 'Inquire about similar project'
                                                : 'สอบถามโปรเจกต์ลักษณะนี้'}
                                        </a>

                                        {selectedProject.link_url && (
                                            <a
                                                href={selectedProject.link_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="admin-button text-sm"
                                            >
                                                <span>{t('portfolio.view_details')}</span>
                                                <ArrowUpRightIcon className="w-4 h-4" />
                                            </a>
                                        )}
                                    </div>
                                </motion.div>
                            )
                        })()}
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    )
}
