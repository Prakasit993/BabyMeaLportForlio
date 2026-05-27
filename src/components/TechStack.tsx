'use client'

import { AnimatePresence, motion, Variants } from 'framer-motion'
import { useState } from 'react'
import { getProjectCategoryMeta, resolveProjectCategory } from '@/lib/project-categories'
import type { Project, TechStack as TechStackType } from '@/lib/types'
import { useLanguage } from '@/lib/context/language-context'

interface TechStackProps {
    techStack: TechStackType[]
    projects: Project[]
}

const defaultTechStack: TechStackType[] = [
    {
        id: '1',
        category: 'Frontend & Design',
        category_en: 'Frontend & Design',
        icon: '🎨',
        items: ['Next.js', 'Typescript', 'Tailwind', 'Framer', 'Figma', 'UI/UX'],
        sort_order: 1,
        created_at: '',
        updated_at: ''
    },
    {
        id: '2',
        category: 'Backend & Cloud',
        category_en: 'Backend & Cloud',
        icon: '☁️',
        items: ['Supabase', 'Node.js', 'Python', 'Docker', 'PostgreSQL', 'AWS'],
        sort_order: 2,
        created_at: '',
        updated_at: ''
    },
    {
        id: '3',
        category: 'AI & Logic',
        category_en: 'AI & Logic',
        icon: '🧠',
        items: ['OpenAI API', 'LangChain', 'n8n', 'Make', 'Claude', 'Automation'],
        sort_order: 3,
        created_at: '',
        updated_at: ''
    },
    {
        id: '4',
        category: 'Tools & DevOps',
        category_en: 'Tools & DevOps',
        icon: '🛠️',
        items: ['Git', 'VS Code', 'Postman', 'Vercel', 'Monitoring', 'CI/CD'],
        sort_order: 4,
        created_at: '',
        updated_at: ''
    }
]

export default function TechStack({ techStack, projects }: TechStackProps) {
    const { locale, t } = useLanguage()
    const displayStack = techStack.length > 0 ? techStack : defaultTechStack
    const toneClasses = [
        'tech-stack-card--frontend',
        'tech-stack-card--backend',
        'tech-stack-card--ai',
        'tech-stack-card--infra',
    ]
    const [selectedTech, setSelectedTech] = useState<{
        item: string
        categoryLabel: string
        categoryIcon: string
    } | null>(null)
    const [activeRelatedIndex, setActiveRelatedIndex] = useState(0)

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15
            }
        }
    }

    const categoryVariants = {
        hidden: { opacity: 0, scale: 0.9, y: 30 },
        visible: {
            opacity: 1,
            scale: 1,
            y: 0,
            transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }
        }
    }

    const relatedProjects = selectedTech
        ? projects.filter(project => (project.linked_tech_items || []).includes(selectedTech.item))
        : []
    const currentRelatedProject = relatedProjects[activeRelatedIndex] || relatedProjects[0] || null

    function openTechItem(item: string, categoryLabel: string, categoryIcon: string) {
        setSelectedTech({ item, categoryLabel, categoryIcon })
        setActiveRelatedIndex(0)
    }

    function goToPreviousProject() {
        if (relatedProjects.length <= 1) return
        setActiveRelatedIndex(prev => (prev - 1 + relatedProjects.length) % relatedProjects.length)
    }

    function goToNextProject() {
        if (relatedProjects.length <= 1) return
        setActiveRelatedIndex(prev => (prev + 1) % relatedProjects.length)
    }

    return (
        <section className="py-32 relative overflow-hidden" id="tech-stack">
            {/* Background elements */}
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-[var(--accent-tertiary)]/5 blur-[150px] rounded-full translate-x-1/2 translate-y-1/2"></div>

            <div className="container relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="section-header"
                >
                    <div className="section-label">Tech Stack</div>
                    <h2 className="section-title">{t('tech.title')}</h2>
                </motion.div>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="tech-stack-grid"
                >
                    {displayStack.map((category, index) => (
                        <motion.div
                            key={category.id}
                            variants={categoryVariants}
                            className={`glass-card tech-stack-card ${toneClasses[index % toneClasses.length]} group`}
                        >
                            <div className="tech-stack-card__inner">
                                <div className="tech-stack-card__shine"></div>
                                <div className="tech-stack-card__glow-primary"></div>
                                <div className="tech-stack-card__glow-secondary"></div>

                                <div className="tech-stack-card__icon">
                                    {category.icon}
                                </div>

                                <div className="tech-stack-card__body">
                                    <h3 className="tech-stack-card__title">
                                    {locale === 'en' ? (category.category_en || category.category) : (category.category || category.category_en)}
                                    </h3>

                                    <div className="tech-stack-card__items">
                                        {category.items.map((item) => (
                                            <motion.button
                                                key={item}
                                                type="button"
                                                whileHover={{ scale: 1.06, y: -2 }}
                                                onClick={() => openTechItem(
                                                    item,
                                                    locale === 'en'
                                                        ? (category.category_en || category.category)
                                                        : (category.category || category.category_en || ''),
                                                    category.icon
                                                )}
                                                className="tech-stack-card__item"
                                            >
                                                {item}
                                            </motion.button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>

            <AnimatePresence>
                {selectedTech && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[120] bg-[rgba(5,10,30,0.72)] backdrop-blur-md flex items-center justify-center px-4 py-8"
                        onClick={() => setSelectedTech(null)}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 24, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 16, scale: 0.98 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            className="w-full max-w-3xl glass-card p-2 rounded-[28px]"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <div className="rounded-[24px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] p-6 sm:p-7 md:p-8">
                                <div className="flex items-start justify-between gap-4 mb-6">
                                    <div className="flex items-start gap-4">
                                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-white/12 to-white/5 border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.22)] flex items-center justify-center text-2xl shrink-0">
                                            {selectedTech.categoryIcon}
                                        </div>
                                        <div>
                                            <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--accent-tertiary)] font-bold mb-2">
                                                {selectedTech.categoryLabel}
                                            </p>
                                            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
                                                {selectedTech.item}
                                            </h3>
                                            <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                                                {locale === 'en'
                                                    ? 'Projects explicitly linked to this tech item from the admin dashboard.'
                                                    : 'โปรเจกต์ที่ถูกเชื่อมกับ tech รายการนี้ไว้จากระบบหลังบ้านโดยตรง'}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedTech(null)}
                                        className="min-h-11 min-w-11 rounded-2xl bg-white/5 border border-white/10 text-[var(--text-secondary)] hover:text-white hover:border-[var(--accent-primary)]/30 transition-colors"
                                        aria-label={locale === 'en' ? 'Close popup' : 'ปิดหน้าต่าง'}
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 mb-5 text-sm text-[var(--text-muted)]">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <span>
                                            {locale === 'en'
                                                ? `${relatedProjects.length} linked project(s)`
                                                : `มี ${relatedProjects.length} โปรเจกต์ที่เชื่อมอยู่`}
                                        </span>

                                        {relatedProjects.length > 1 && (
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={goToPreviousProject}
                                                    className="min-h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-[var(--text-secondary)] hover:text-white hover:border-[var(--accent-primary)]/30 transition-colors"
                                                >
                                                    {locale === 'en' ? 'Prev' : 'ก่อนหน้า'}
                                                </button>
                                                <span className="text-xs font-semibold text-[var(--text-secondary)] min-w-[56px] text-center">
                                                    {activeRelatedIndex + 1} / {relatedProjects.length}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={goToNextProject}
                                                    className="min-h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-[var(--text-secondary)] hover:text-white hover:border-[var(--accent-primary)]/30 transition-colors"
                                                >
                                                    {locale === 'en' ? 'Next' : 'ถัดไป'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {relatedProjects.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-5 py-6 text-center text-[var(--text-secondary)] leading-relaxed">
                                        {locale === 'en'
                                            ? 'No projects are linked to this tech item yet. You can assign them from the admin dashboard in the project form.'
                                            : 'ยังไม่มีโปรเจกต์ที่เชื่อมกับ tech รายการนี้ สามารถไปเลือกเชื่อมได้จากระบบหลังบ้านในฟอร์มโปรเจกต์'}
                                    </div>
                                ) : currentRelatedProject ? (
                                    <div className="space-y-4">
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={currentRelatedProject.id}
                                                initial={{ opacity: 0, x: 24 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -24 }}
                                                transition={{ duration: 0.22, ease: 'easeOut' }}
                                                className="rounded-2xl border border-white/8 bg-white/[0.03] px-5 py-4"
                                            >
                                                {(() => {
                                                    const categoryMeta = getProjectCategoryMeta(resolveProjectCategory(currentRelatedProject), locale)
                                                    return (
                                                        <>
                                                            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                                                                <div>
                                                                    <h4 className="text-lg font-bold text-[var(--text-primary)]">
                                                                        {locale === 'en'
                                                                            ? (currentRelatedProject.title_en || currentRelatedProject.title)
                                                                            : (currentRelatedProject.title || currentRelatedProject.title_en)}
                                                                    </h4>
                                                                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                                                                        {locale === 'en'
                                                                            ? (currentRelatedProject.subtitle_en || currentRelatedProject.subtitle)
                                                                            : (currentRelatedProject.subtitle || currentRelatedProject.subtitle_en)}
                                                                    </p>
                                                                </div>
                                                                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-[0.18em] uppercase text-[var(--text-muted)]">
                                                                    <span>{categoryMeta.icon}</span>
                                                                    <span>{categoryMeta.label}</span>
                                                                </span>
                                                            </div>

                                                            {currentRelatedProject.link_url ? (
                                                                <a
                                                                    href={currentRelatedProject.link_url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-primary)] hover:text-[var(--accent-secondary)] transition-colors"
                                                                >
                                                                    {locale === 'en' ? 'Open project' : 'เปิดโปรเจกต์'}
                                                                    <span>↗</span>
                                                                </a>
                                                            ) : (
                                                                <div className="text-sm text-[var(--text-muted)]">
                                                                    {locale === 'en'
                                                                        ? 'This project does not have an external link yet.'
                                                                        : 'โปรเจกต์นี้ยังไม่ได้ใส่ลิงก์ภายนอก'}
                                                                </div>
                                                            )}
                                                        </>
                                                    )
                                                })()}
                                            </motion.div>
                                        </AnimatePresence>

                                        {relatedProjects.length > 1 && (
                                            <div className="flex items-center justify-center gap-2 pt-1">
                                                {relatedProjects.map((project, index) => (
                                                    <button
                                                        key={project.id}
                                                        type="button"
                                                        onClick={() => setActiveRelatedIndex(index)}
                                                        className={`h-2.5 rounded-full transition-all ${
                                                            index === activeRelatedIndex
                                                                ? 'w-8 bg-[var(--accent-primary)]'
                                                                : 'w-2.5 bg-white/20 hover:bg-white/35'
                                                        }`}
                                                        aria-label={`${locale === 'en' ? 'View project' : 'ดูโปรเจกต์'} ${index + 1}`}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : null}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    )
}
