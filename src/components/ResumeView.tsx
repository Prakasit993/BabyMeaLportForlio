'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/lib/context/language-context'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { buildDownloadHref, formatLineUrl, getLocalizedText } from '@/lib/format'
import { DEFAULT_EXPERIENCES, DEFAULT_PROJECTS, DEFAULT_TECH_STACK } from '@/lib/default-data'
import {
    calculateExperienceDuration,
    formatExperiencePeriod,
    getEmploymentTypeLabel,
} from '@/lib/experience-utils'
import { getProjectCategoryMeta, resolveProjectCategory } from '@/lib/project-categories'
import { parseProjectDescription } from '@/lib/project-description'
import { expandRawTechTags } from '@/lib/project-audience'
import { DownloadIcon, PrinterIcon } from '@/components/Icons'
import type { Profile, Project, TechStack, WorkExperience } from '@/lib/types'

interface ResumeViewProps {
    profile: Profile | null
    experiences: WorkExperience[]
    projects: Project[]
    techStack: TechStack[]
}

function formatDisplayUrl(rawUrl: string): string {
    try {
        const parsed = new URL(rawUrl)
        const cleanPath = parsed.pathname.replace(/\/+$/, '')
        return `${parsed.hostname.replace(/^www\./, '')}${cleanPath}`
    } catch {
        return rawUrl.replace(/^https?:\/\//, '').split('?')[0]
    }
}

function buildQrSvgUrl(data: string): string {
    return `https://api.qrserver.com/v1/create-qr-code/?format=svg&size=140x140&margin=1&ecc=M&data=${encodeURIComponent(data)}`
}

export default function ResumeView({
    profile,
    experiences,
    projects,
    techStack,
}: ResumeViewProps) {
    const { locale } = useLanguage()
    const [showPhoto, setShowPhoto] = useState(true)
    const [showQrCodes, setShowQrCodes] = useState(true)
    const [portfolioOrigin, setPortfolioOrigin] = useState('')

    useEffect(() => {
        const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
        setPortfolioOrigin(configuredUrl || window.location.origin)
    }, [])

    const displayExperiences = experiences.length > 0 ? experiences : DEFAULT_EXPERIENCES
    const displayProjects = projects.length > 0 ? projects : DEFAULT_PROJECTS
    const displayTechStack = techStack.length > 0 ? techStack : DEFAULT_TECH_STACK

    const fullName = getLocalizedText(
        locale,
        profile?.full_name,
        profile?.full_name_en,
        'System Engineer / Automation Engineer'
    )
    const headline = getLocalizedText(
        locale,
        profile?.headline,
        profile?.headline_en,
        'System Engineer / Automation Engineer | Business Solution Architect'
    )
    const intro = getLocalizedText(
        locale,
        profile?.introduction,
        profile?.introduction_en,
        locale === 'en'
            ? '5 years in banking (SCB) turned IT Operations, Web & Marketing Data specialist. Managing IT infra, 5 production web systems, and a Supabase + Claude AI pipeline reconciling ad spend with real MCS sales.'
            : 'ประสบการณ์ 5 ปีจากสายธนาคาร (SCB) สู่สาย IT Operations, เว็บไซต์ และระบบข้อมูลการตลาด ปัจจุบันดูแลโครงสร้างพื้นฐานไอที เว็บไซต์ 5 ระบบ และวางศูนย์ข้อมูลโฆษณาบน Supabase เชื่อม Claude AI วิเคราะห์และกระทบยอดขายจริง (MCS)'
    )
    const philosophy = getLocalizedText(locale, profile?.philosophy, profile?.philosophy_en)

    const resumeUrl = profile?.social_links?.resume_url
    const resumeFilename = profile?.social_links?.resume_filename || `${fullName}-Resume.pdf`
    const lineUrl = formatLineUrl(profile?.social_links?.line)

    // Proper typography: never apply wide letter-spacing to Thai script (breaks vowels & tone marks)
    const sectionHeadingClass =
        locale === 'en'
            ? 'text-xs font-extrabold uppercase tracking-[0.16em] text-indigo-700 border-b border-indigo-100 pb-1.5 mb-2.5'
            : 'text-sm font-bold tracking-normal text-indigo-700 border-b border-indigo-100 pb-1.5 mb-2.5'

    const hasAnyQr = showQrCodes && (Boolean(lineUrl) || Boolean(portfolioOrigin))

    return (
        <div className="min-h-[100dvh] py-6 sm:py-10 px-4 print:p-0 print:bg-white">
            {/* Top Toolbar (Hidden on Print) */}
            <div className="max-w-[840px] mx-auto mb-5 space-y-3 print:hidden">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/"
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/12 inline-flex items-center gap-2 transition-colors"
                    >
                        <span aria-hidden="true">←</span>
                        <span>{locale === 'en' ? 'Back to Portfolio' : 'กลับหน้า Portfolio'}</span>
                    </Link>

                    <div className="flex flex-wrap items-center gap-2">
                        <LanguageSwitcher variant="inline" />

                        {resumeUrl && (
                            <a
                                href={buildDownloadHref(resumeUrl, resumeFilename)}
                                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.08] border border-white/15 text-xs sm:text-sm font-semibold text-white hover:bg-white/15 inline-flex items-center gap-2 transition-colors"
                            >
                                <DownloadIcon className="w-4 h-4 text-[var(--accent-tertiary)]" />
                                <span>{locale === 'en' ? 'Uploaded PDF' : 'ไฟล์ PDF ต้นฉบับ'}</span>
                            </a>
                        )}

                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-500/25 hover:brightness-110 inline-flex items-center gap-2 transition-all cursor-pointer"
                        >
                            <PrinterIcon className="w-4 h-4" />
                            <span>{locale === 'en' ? 'Print / Save PDF' : 'พิมพ์ / บันทึก PDF'}</span>
                        </button>
                    </div>
                </div>

                {/* Print Layout Options Bar (Thai HR vs International ATS) */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300">
                    <div className="flex flex-wrap items-center gap-4">
                        {profile?.avatar_url && (
                            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={showPhoto}
                                    onChange={(e) => setShowPhoto(e.target.checked)}
                                    className="accent-indigo-500 w-3.5 h-3.5 rounded"
                                />
                                <span>{locale === 'en' ? 'Show Photo (TH Style)' : 'แสดงรูปโปรไฟล์'}</span>
                            </label>
                        )}
                        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={showQrCodes}
                                onChange={(e) => setShowQrCodes(e.target.checked)}
                                className="accent-indigo-500 w-3.5 h-3.5 rounded"
                            />
                            <span>
                                {locale === 'en'
                                    ? 'Print QR Codes (LINE & Live Demo)'
                                    : 'แสดง QR Code สำหรับพิมพ์ (LINE & เว็บเดโม)'}
                            </span>
                        </label>
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">
                        {locale === 'en'
                            ? 'Tip: Links stay clickable in PDF; QR codes work on paper.'
                            : 'ลิงก์คลิกได้ในไฟล์ PDF และสแกน QR ได้ทันทีเมื่อพิมพ์ลงกระดาษ'}
                    </span>
                </div>
            </div>

            {/* A4 Printable Resume Sheet */}
            <article className="max-w-[840px] mx-auto bg-white text-slate-900 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.45)] p-6 sm:p-10 print:shadow-none print:rounded-none print:p-0 print:max-w-none">
                {/* Header: Identity + Clickable Links + Scannable Print QR Codes */}
                <header className="border-b-2 border-slate-900 pb-5 mb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                        {showPhoto && profile?.avatar_url && (
                            <img
                                src={profile.avatar_url}
                                alt={fullName}
                                className="w-16 h-16 sm:w-[78px] sm:h-[78px] rounded-xl object-cover object-top border border-indigo-200/80 shadow-sm print:shadow-none shrink-0"
                            />
                        )}

                        <div className="min-w-0 flex-1">
                            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-950 leading-tight">
                                {fullName}
                            </h1>
                            <p className="text-sm sm:text-base font-semibold text-indigo-700 mt-0.5">
                                {headline}
                            </p>

                            {/* Clean Contact Grid (Clickable in PDF, Readable on Paper) */}
                            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
                                {profile?.email && (
                                    <span>
                                        <strong className="text-slate-900">Email:</strong>{' '}
                                        <a href={`mailto:${profile.email}`} className="hover:underline">
                                            {profile.email}
                                        </a>
                                    </span>
                                )}
                                {profile?.social_links?.phone && (
                                    <span>
                                        <strong className="text-slate-900">Tel:</strong>{' '}
                                        <a href={`tel:${profile.social_links.phone}`} className="hover:underline">
                                            {profile.social_links.phone}
                                        </a>
                                    </span>
                                )}
                                {profile?.social_links?.github && (
                                    <span>
                                        <strong className="text-slate-900">GitHub:</strong>{' '}
                                        <a
                                            href={profile.social_links.github}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="underline text-slate-800"
                                        >
                                            {formatDisplayUrl(profile.social_links.github)}
                                        </a>
                                    </span>
                                )}
                                {profile?.social_links?.linkedin && (
                                    <span>
                                        <strong className="text-slate-900">LinkedIn:</strong>{' '}
                                        <a
                                            href={profile.social_links.linkedin}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="underline text-slate-800"
                                        >
                                            {formatDisplayUrl(profile.social_links.linkedin)}
                                        </a>
                                    </span>
                                )}
                                {lineUrl && (
                                    <span>
                                        <strong className="text-slate-900">LINE:</strong>{' '}
                                        <a
                                            href={lineUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="underline text-emerald-700 font-medium"
                                        >
                                            {locale === 'en'
                                                ? showQrCodes
                                                    ? 'Add Friend (Click or Scan QR)'
                                                    : 'Add Friend on LINE'
                                                : showQrCodes
                                                  ? 'เพิ่มเพื่อน (คลิกหรือสแกน QR)'
                                                  : 'คลิกเพิ่มเพื่อน LINE'}
                                        </a>
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Scannable Print QR Codes (LINE + Live Interactive Portfolio) */}
                    {hasAnyQr && (
                        <div className="flex items-start gap-2.5 shrink-0 print:flex">
                            {lineUrl && (
                                <a
                                    href={lineUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={locale === 'en' ? 'Scan or click to add on LINE' : 'สแกนหรือคลิกเพื่อแอด LINE'}
                                    className="flex flex-col items-center p-1.5 rounded-lg border border-emerald-200 bg-emerald-50/40 hover:border-emerald-400 transition-colors"
                                >
                                    <img
                                        src={buildQrSvgUrl(lineUrl)}
                                        alt="LINE QR Code"
                                        width={62}
                                        height={62}
                                        loading="eager"
                                        className="w-[62px] h-[62px] bg-white rounded"
                                    />
                                    <span className="mt-1 text-[9.5px] font-bold text-emerald-800 leading-none">
                                        {locale === 'en' ? 'Scan LINE' : 'สแกน LINE'}
                                    </span>
                                </a>
                            )}

                            {portfolioOrigin && (
                                <a
                                    href={portfolioOrigin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={locale === 'en' ? 'Scan to view interactive video demos' : 'สแกนดูเว็บ Portfolio และวิดีโอเดโม'}
                                    className="flex flex-col items-center p-1.5 rounded-lg border border-indigo-200 bg-indigo-50/40 hover:border-indigo-400 transition-colors"
                                >
                                    <img
                                        src={buildQrSvgUrl(portfolioOrigin)}
                                        alt="Portfolio QR Code"
                                        width={62}
                                        height={62}
                                        loading="eager"
                                        className="w-[62px] h-[62px] bg-white rounded"
                                    />
                                    <span className="mt-1 text-[9.5px] font-bold text-indigo-800 leading-none">
                                        {locale === 'en' ? 'Live Demos' : 'ดูเดโมจริง'}
                                    </span>
                                </a>
                            )}
                        </div>
                    )}
                </header>

                {/* Summary */}
                <section className="mb-5">
                    <h2 className={sectionHeadingClass}>
                        {locale === 'en' ? 'Professional Summary' : 'สรุปประวัติและความเชี่ยวชาญ'}
                    </h2>
                    <p className="text-[13px] leading-[1.7] text-slate-700 whitespace-pre-line">
                        {intro}
                    </p>
                </section>

                {/* Work Experience (Auto-synced from Supabase / NDA-Safe Defaults) */}
                <section className="mb-5">
                    <h2 className={sectionHeadingClass}>
                        {locale === 'en' ? 'Work Experience' : 'ประสบการณ์การทำงาน'}
                    </h2>
                    <div className="space-y-3.5">
                        {displayExperiences.map((exp) => {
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
                                <div
                                    key={exp.id}
                                    className="border-l-[2.5px] border-slate-800 pl-3.5 py-0.5 print:break-inside-avoid"
                                >
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="text-sm font-bold text-slate-950">
                                            {role}{' '}
                                            <span className="text-[11px] font-semibold text-slate-500">
                                                ({typeLabel})
                                            </span>
                                        </h3>
                                        <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                                            {period}
                                            {duration ? ` · ${duration}` : ''}
                                        </span>
                                    </div>

                                    <p className="text-[12px] font-semibold text-indigo-700 mb-1">
                                        {company}
                                        {location ? (
                                            <span className="font-normal text-slate-500"> · {location}</span>
                                        ) : null}
                                    </p>

                                    {summary && (
                                        <p className="text-[12px] text-slate-700 leading-relaxed mb-1">
                                            {summary}
                                        </p>
                                    )}

                                    {highlights.length > 0 && (
                                        <ul className="list-disc pl-4 space-y-0.5 text-[11.5px] text-slate-700 leading-relaxed">
                                            {highlights.map((item, idx) => {
                                                const colonIdx = item.indexOf(':')
                                                if (colonIdx > 0 && colonIdx < 42) {
                                                    return (
                                                        <li key={idx}>
                                                            <strong className="text-slate-900">
                                                                {item.slice(0, colonIdx)}:
                                                            </strong>
                                                            {item.slice(colonIdx + 1)}
                                                        </li>
                                                    )
                                                }
                                                return <li key={idx}>{item}</li>
                                            })}
                                        </ul>
                                    )}

                                    {exp.tech_used?.length > 0 && (
                                        <p className="mt-1 text-[10.5px] font-medium text-slate-500">
                                            {locale === 'en' ? 'Tools' : 'เครื่องมือ'}: {exp.tech_used.join(' · ')}
                                        </p>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </section>

                {/* Compact 2x2 Technical Skills Grid (Saves Vertical A4 Space) */}
                <section className="mb-5">
                    <h2 className={sectionHeadingClass}>
                        {locale === 'en' ? 'Technical Skills' : 'ทักษะและเครื่องมือทางเทคนิค'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5">
                        {displayTechStack.map((group) => (
                            <div
                                key={group.id}
                                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 print:break-inside-avoid"
                            >
                                <h3 className="text-xs font-bold text-slate-900 mb-0.5">
                                    {getLocalizedText(locale, group.category, group.category_en)}
                                </h3>
                                <p className="text-[11.5px] text-slate-700 leading-relaxed">
                                    {group.items.join(' · ')}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Selected Projects (Clean Bullets + Highlighted Impact + Split Tech Stack) */}
                <section className="mb-5">
                    <h2 className={sectionHeadingClass}>
                        {locale === 'en' ? 'Selected Projects & Case Studies' : 'ผลงานเด่นและกรณีศึกษา'}
                    </h2>
                    <div className="space-y-3.5">
                        {displayProjects.map((project) => {
                            const cat = resolveProjectCategory(project)
                            const meta = getProjectCategoryMeta(cat, locale)
                            const title = getLocalizedText(locale, project.title, project.title_en)
                            const subtitle = getLocalizedText(locale, project.subtitle, project.subtitle_en)
                            const rawDesc = getLocalizedText(locale, project.description, project.description_en)
                            const sections = parseProjectDescription(rawDesc, locale)
                            const cleanTech = expandRawTechTags(project)

                            return (
                                <div
                                    key={project.id}
                                    className="border-l-[2.5px] border-indigo-600 pl-3.5 py-0.5 print:break-inside-avoid"
                                >
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="text-sm font-bold text-slate-950">
                                            {title}{' '}
                                            <span className="text-[11px] font-semibold text-indigo-700">
                                                · {meta.label}
                                            </span>
                                        </h3>
                                        {project.link_url && (
                                            <a
                                                href={project.link_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-[11px] text-indigo-700 underline"
                                            >
                                                {formatDisplayUrl(project.link_url)}
                                            </a>
                                        )}
                                    </div>

                                    {subtitle && (
                                        <p className="text-[11.5px] font-medium text-slate-600 mb-1">
                                            {subtitle}
                                        </p>
                                    )}

                                    {sections.length > 0 ? (
                                        <ul className="space-y-0.5 text-[12px] text-slate-700 leading-relaxed">
                                            {sections.map((sec, i) => {
                                                const isImpact = sec.def.key === 'impact'
                                                return (
                                                    <li
                                                        key={i}
                                                        className={
                                                            isImpact
                                                                ? 'text-emerald-900 font-medium bg-emerald-50/80 border border-emerald-200/70 rounded px-2 py-1 mt-1'
                                                                : ''
                                                        }
                                                    >
                                                        <strong
                                                            className={
                                                                isImpact ? 'text-emerald-800' : 'text-slate-900'
                                                            }
                                                        >
                                                            {sec.def.label}:
                                                        </strong>{' '}
                                                        {sec.cleanPoints.join(' · ')}
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    ) : (
                                        <p className="text-[12px] text-slate-700 leading-relaxed">
                                            {rawDesc}
                                        </p>
                                    )}

                                    {cleanTech.length > 0 && (
                                        <p className="mt-1 text-[11px] font-medium text-slate-500">
                                            Stack: {cleanTech.join(' · ')}
                                        </p>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </section>

                {/* Philosophy */}
                {philosophy && (
                    <section className="pt-3.5 border-t border-slate-200 print:break-inside-avoid">
                        <h2 className={sectionHeadingClass}>
                            {locale === 'en' ? 'Engineering Philosophy' : 'แนวคิดในการทำงาน'}
                        </h2>
                        <p className="text-[12.5px] text-slate-700 leading-relaxed">
                            {philosophy}
                        </p>
                    </section>
                )}
            </article>
        </div>
    )
}
