'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/lib/context/language-context'
import { DEFAULT_EXPERIENCES } from '@/lib/default-data'
import { getLocalizedText } from '@/lib/format'
import {
    calculateExperienceDuration,
    formatExperiencePeriod,
    getEmploymentTypeLabel,
} from '@/lib/experience-utils'
import SpotlightCard from '@/components/fx/SpotlightCard'
import { BriefcaseIcon, CalendarIcon, CheckIcon } from '@/components/Icons'
import type { WorkExperience as WorkExperienceType } from '@/lib/types'

interface WorkExperienceProps {
    experiences: WorkExperienceType[]
}

function renderHighlightItem(text: string) {
    const colonIndex = text.indexOf(':')
    if (colonIndex > 0 && colonIndex < 44) {
        const prefix = text.slice(0, colonIndex).trim()
        const body = text.slice(colonIndex + 1).trim()
        return (
            <>
                <strong className="text-white font-semibold">{prefix}:</strong> {body}
            </>
        )
    }
    return text
}

export default function WorkExperience({ experiences }: WorkExperienceProps) {
    const { locale, t } = useLanguage()
    const displayExperiences = experiences.length > 0 ? experiences : DEFAULT_EXPERIENCES

    return (
        <section
            id="experience"
            className="py-20 sm:py-28 relative overflow-hidden"
        >
            <div aria-hidden="true" className="fx-section-beam absolute top-0 left-0 right-0" />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/3 right-0 w-72 h-72 bg-indigo-500/10 blur-[130px] rounded-full translate-x-1/2"
            />

            <div className="container relative z-10">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5 }}
                    className="section-header"
                >
                    <div className="section-label">{t('experience.label')}</div>
                    <h2 className="section-title">{t('experience.title')}</h2>
                    <p className="section-description">{t('experience.description')}</p>
                </motion.div>

                {/* Vertical Career Timeline */}
                <div className="max-w-4xl mx-auto relative">
                    {/* Vertical Luminous Spine */}
                    <div
                        aria-hidden="true"
                        className="absolute left-3.5 sm:left-5 top-4 bottom-4 w-px bg-gradient-to-b from-emerald-400/60 via-indigo-400/45 to-transparent"
                    />

                    <div className="space-y-6 sm:space-y-7">
                        {displayExperiences.map((exp, idx) => {
                            const role = getLocalizedText(locale, exp.role, exp.role_en)
                            const company = getLocalizedText(locale, exp.company, exp.company_en)
                            const location = getLocalizedText(locale, exp.location, exp.location_en)
                            const summary = getLocalizedText(locale, exp.summary, exp.summary_en)
                            const highlights =
                                locale === 'en'
                                    ? exp.highlights_en?.length
                                        ? exp.highlights_en
                                        : exp.highlights
                                    : exp.highlights?.length
                                      ? exp.highlights
                                      : exp.highlights_en || []

                            const period = formatExperiencePeriod(
                                exp.start_date,
                                exp.end_date,
                                exp.is_current,
                                locale
                            )
                            const duration = calculateExperienceDuration(
                                exp.start_date,
                                exp.end_date,
                                exp.is_current,
                                locale
                            )
                            const typeLabel = getEmploymentTypeLabel(exp.employment_type, locale)

                            return (
                                <motion.article
                                    key={exp.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.45, delay: Math.min(idx * 0.08, 0.24) }}
                                    className="relative pl-10 sm:pl-14"
                                >
                                    {/* Timeline Milestone Node */}
                                    <div
                                        aria-hidden="true"
                                        className="absolute left-[7px] sm:left-[13px] top-7 flex items-center justify-center"
                                    >
                                        {exp.is_current && (
                                            <span className="absolute w-5 h-5 rounded-full bg-emerald-400/25 animate-ping" />
                                        )}
                                        <span
                                            className={`relative w-3.5 h-3.5 rounded-full border-2 border-[#070815] ${
                                                exp.is_current
                                                    ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]'
                                                    : 'bg-indigo-400 shadow-[0_0_10px_#818cf8]'
                                            }`}
                                        />
                                    </div>

                                    <SpotlightCard
                                        spotlightColor={
                                            exp.is_current
                                                ? 'rgba(16, 185, 129, 0.14)'
                                                : 'rgba(99, 102, 241, 0.14)'
                                        }
                                        borderGlowColor={
                                            exp.is_current
                                                ? 'rgba(52, 211, 153, 0.5)'
                                                : 'rgba(129, 140, 248, 0.45)'
                                        }
                                        className="glass-card p-5 sm:p-7"
                                    >
                                        {/* Top Badges Row */}
                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-semibold text-slate-200">
                                                    <BriefcaseIcon className="w-3.5 h-3.5 text-indigo-300" />
                                                    <span>{typeLabel}</span>
                                                </span>

                                                {exp.is_current && (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-[11px] font-semibold text-emerald-300">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                                                        <span>{locale === 'en' ? 'Current' : 'ปัจจุบัน'}</span>
                                                    </span>
                                                )}
                                            </div>

                                            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 tabular-nums">
                                                <CalendarIcon className="w-3.5 h-3.5 text-[var(--accent-tertiary)] shrink-0" />
                                                <span>{period}</span>
                                                {duration && (
                                                    <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[11px] font-semibold text-cyan-200">
                                                        {duration}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Role + Company */}
                                        <div className="mb-3">
                                            <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight leading-snug">
                                                {role}
                                            </h3>
                                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
                                                <span className="font-semibold text-[var(--accent-tertiary)]">
                                                    {company}
                                                </span>
                                                {location && (
                                                    <span className="text-[var(--text-muted)]">
                                                        · {location}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Concise Summary */}
                                        {summary && (
                                            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                                                {summary}
                                            </p>
                                        )}

                                        {/* Key Scope & Highlights */}
                                        {highlights.length > 0 && (
                                            <ul className="space-y-2 mb-5 rounded-xl bg-white/[0.025] border border-white/[0.07] p-4">
                                                {highlights.map((item, hIdx) => (
                                                    <li
                                                        key={hIdx}
                                                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed"
                                                    >
                                                        <CheckIcon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                                        <span>{renderHighlightItem(item)}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}

                                        {/* Tools & Technologies Used */}
                                        {exp.tech_used?.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/[0.07]">
                                                {exp.tech_used.map((tech) => (
                                                    <span
                                                        key={tech}
                                                        className="px-2.5 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-[11px] font-mono text-slate-300"
                                                    >
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </SpotlightCard>
                                </motion.article>
                            )
                        })}
                    </div>
                </div>
            </div>
        </section>
    )
}
