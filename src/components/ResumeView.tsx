'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/lib/context/language-context'
import {
    DEFAULT_EDUCATION,
    DEFAULT_EXPERIENCES,
    DEFAULT_PROJECTS,
    DEFAULT_TECH_STACK,
} from '@/lib/default-data'
import {
    buildDownloadHref,
    formatLineUrl,
    getLocalizedText,
} from '@/lib/format'
import {
    calculateExperienceDuration,
    formatExperiencePeriod,
    getEmploymentTypeLabel,
} from '@/lib/experience-utils'
import {
    getProjectCategoryMeta,
    resolveProjectCategory,
} from '@/lib/project-categories'
import { parseProjectDescription } from '@/lib/project-description'
import { expandRawTechTags } from '@/lib/project-audience'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import QrCodeSvg from '@/components/QrCodeSvg'
import { DownloadIcon, PrinterIcon } from '@/components/Icons'
import type { Profile, Project, TechStack, WorkExperience } from '@/lib/types'

function formatDisplayUrl(url: string): string {
    return url
        .replace(/^https?:\/\/(www\.)?/i, '')
        .replace(/[?#].*$/, '')
        .replace(/\/+$/, '')
}

function cleanExternalUrl(url: string): string {
    try {
        const parsed = new URL(url)
        // Strip noisy mobile share UTM tracking parameters (e.g. LinkedIn Android share links)
        for (const key of Array.from(parsed.searchParams.keys())) {
            if (key.toLowerCase().startsWith('utm_')) {
                parsed.searchParams.delete(key)
            }
        }
        return parsed.toString()
    } catch {
        return url
    }
}

interface ResumeViewProps {
    profile: Profile | null
    experiences: WorkExperience[]
    projects: Project[]
    techStack: TechStack[]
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
    const [includeProjectsPage, setIncludeProjectsPage] = useState(true)
    const [portfolioOrigin, setPortfolioOrigin] = useState('https://mybabymeal.com')

    useEffect(() => {
        const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
        if (configuredUrl) {
            setPortfolioOrigin(configuredUrl)
        } else if (window.location.origin && !window.location.origin.includes('localhost')) {
            setPortfolioOrigin(window.location.origin)
        }
    }, [])

    // Lock light color-scheme immediately while viewing /resume so Android Chrome / mobile print spoolers
    // NEVER auto-invert the CV sheet into dark mode even when printed via browser menu.
    useEffect(() => {
        const html = document.documentElement
        const hadDark = html.classList.contains('dark')
        const prevScheme = html.style.colorScheme

        html.classList.remove('dark')
        html.style.colorScheme = 'light'

        return () => {
            if (hadDark) html.classList.add('dark')
            html.style.colorScheme = prevScheme
        }
    }, [])

    const handlePrint = () => {
        window.print()
    }

    const displayExperiences = experiences.length > 0 ? experiences : DEFAULT_EXPERIENCES
    const displayProjects = projects.length > 0 ? projects : DEFAULT_PROJECTS
    const displayTechStack = techStack.length > 0 ? techStack : DEFAULT_TECH_STACK

    const fullName = getLocalizedText(
        locale,
        profile?.full_name,
        profile?.full_name_en,
        locale === 'en' ? 'Prakasit Kangthin' : 'ประกาศิต กางถิ่น'
    )
    const headline = getLocalizedText(
        locale,
        profile?.headline,
        profile?.headline_en,
        locale === 'en'
            ? 'IT Operations, Web & Marketing Data Systems'
            : 'พัฒนาระบบข้อมูล และการตลาด'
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
    const resumeFilename = profile?.social_links?.resume_filename || `${fullName}-CV.pdf`
    const lineUrl = formatLineUrl(profile?.social_links?.line)

    // Proper Thai typography: zero wide letter-spacing on Thai headings (prevents vowel/tone splitting)
    const sidebarHeadingClass =
        locale === 'en'
            ? 'text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-indigo-700 border-b border-indigo-200/80 pb-1 mb-2'
            : 'text-[12.5px] font-bold tracking-normal text-indigo-700 border-b border-indigo-200/80 pb-1 mb-2'

    const mainHeadingClass =
        locale === 'en'
            ? 'text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-900 border-b-2 border-indigo-600 pb-1 mb-2.5 inline-flex items-center gap-2'
            : 'text-[13.5px] font-bold tracking-normal text-slate-900 border-b-2 border-indigo-600 pb-1 mb-2.5 inline-flex items-center gap-2'

    const hasAnyQr = showQrCodes && (Boolean(lineUrl) || Boolean(portfolioOrigin))
    const totalPages = includeProjectsPage ? 2 : 1

    return (
        <div className="min-h-[100dvh] py-6 sm:py-9 px-3 sm:px-4 print:p-0 print:min-h-0 print:bg-white">
            {/* Top Interactive Controls Toolbar (Hidden on Print) */}
            <div className="max-w-[850px] mx-auto mb-5 space-y-3 print:hidden">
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
                            onClick={handlePrint}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-500/25 hover:brightness-110 inline-flex items-center gap-2 transition-all cursor-pointer"
                        >
                            <PrinterIcon className="w-4 h-4" />
                            <span>
                                {locale === 'en'
                                    ? `Print / Save PDF (${totalPages} ${totalPages === 1 ? 'Page' : 'Pages'})`
                                    : `พิมพ์ / บันทึก PDF (${totalPages} หน้า A4)`}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Print Layout Options Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-slate-200">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        {profile?.avatar_url && (
                            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={showPhoto}
                                    onChange={(e) => setShowPhoto(e.target.checked)}
                                    className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                                />
                                <span>{locale === 'en' ? 'Photo' : 'รูปโปรไฟล์'}</span>
                            </label>
                        )}
                        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={showQrCodes}
                                onChange={(e) => setShowQrCodes(e.target.checked)}
                                className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                            />
                            <span>{locale === 'en' ? 'QR Codes' : 'QR Code'}</span>
                        </label>
                        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={includeProjectsPage}
                                onChange={(e) => setIncludeProjectsPage(e.target.checked)}
                                className="w-4 h-4 rounded accent-indigo-500 cursor-pointer"
                            />
                            <span>
                                {locale === 'en'
                                    ? 'Include Projects (Page 2)'
                                    : 'รวมหน้าผลงานเด่น (หน้า 2)'}
                            </span>
                        </label>
                    </div>

                    <span className="text-[11px] text-slate-400">
                        {locale === 'en'
                            ? 'Print tip: Select A4 paper size for crisp 2-zone layout.'
                            : 'แนะนำ: ตั้งขนาดกระดาษเป็น A4 · QR เป็น Vector คมชัดแม้ไม่มีเน็ต'}
                    </span>
                </div>
            </div>

            {/* ============================================================
                A4 PRINTABLE CV SHEET (Forced Light Ink & Pure White Paper)
               ============================================================ */}
            <article
                style={{ colorScheme: 'light' }}
                className="cv-sheet max-w-[850px] mx-auto bg-white text-slate-900 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.45)] p-5 sm:p-8 print:shadow-none print:rounded-none print:p-0 print:max-w-none"
            >
                {/* ==================== PAGE 1: COMPLETE EXECUTIVE CV ==================== */}
                <div className="cv-page-1">
                    {/* Top Brand Accent Stripe */}
                    <div
                        aria-hidden="true"
                        className="h-1.5 w-full rounded-full bg-gradient-to-r from-indigo-700 via-sky-500 to-emerald-500 mb-4 print:mb-3"
                    />

                    {/* ZONE 1: IDENTITY HEADER + CLICKABLE CONTACTS + INLINE VECTOR QR */}
                    <header className="border-b-2 border-slate-900 pb-3.5 mb-4 flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between gap-3.5">
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            {showPhoto && profile?.avatar_url && (
                                <img
                                    src={profile.avatar_url}
                                    alt={fullName}
                                    className="w-[72px] h-[72px] sm:w-[78px] sm:h-[78px] print:w-[74px] print:h-[74px] rounded-xl object-cover object-top border-2 border-indigo-100 shadow-sm print:shadow-none shrink-0"
                                />
                            )}

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                                    <h1 className="text-[22px] sm:text-[26px] print:text-[24px] font-extrabold tracking-tight text-slate-950 leading-tight">
                                        {fullName}
                                    </h1>
                                    <span className="text-[11px] font-semibold text-slate-500">
                                        {locale === 'en'
                                            ? 'Pathum Thani / Bangkok, Thailand'
                                            : 'ปทุมธานี / กรุงเทพมหานคร'}
                                    </span>
                                </div>

                                <p className="text-[13px] sm:text-[14.5px] print:text-[13.5px] font-bold text-indigo-700 mt-0.5">
                                    {headline}
                                </p>

                                {/* Structured Contact Strip (Clickable in PDF, Crisp on Paper) */}
                                <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-0.5 text-[11px] print:text-[10.5px] text-slate-700">
                                    {profile?.email && (
                                        <span>
                                            <strong className="text-slate-950">Email:</strong>{' '}
                                            <a
                                                href={`mailto:${profile.email}`}
                                                className="text-slate-800 hover:underline"
                                            >
                                                {profile.email}
                                            </a>
                                        </span>
                                    )}
                                    {profile?.social_links?.phone && (
                                        <span>
                                            <strong className="text-slate-950">Tel:</strong>{' '}
                                            <a
                                                href={`tel:${profile.social_links.phone}`}
                                                className="text-slate-800 hover:underline"
                                            >
                                                {profile.social_links.phone}
                                            </a>
                                        </span>
                                    )}
                                    {portfolioOrigin && (
                                        <span>
                                            <strong className="text-slate-950">Web:</strong>{' '}
                                            <a
                                                href={portfolioOrigin}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="underline text-indigo-700 font-medium"
                                            >
                                                {formatDisplayUrl(portfolioOrigin)}
                                            </a>
                                        </span>
                                    )}
                                    {profile?.social_links?.github && (
                                        <span>
                                            <strong className="text-slate-950">GitHub:</strong>{' '}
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
                                            <strong className="text-slate-950">LinkedIn:</strong>{' '}
                                            <a
                                                href={cleanExternalUrl(profile.social_links.linkedin)}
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
                                            <strong className="text-slate-950">LINE:</strong>{' '}
                                            <a
                                                href={lineUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="underline text-emerald-700 font-semibold"
                                            >
                                                {locale === 'en' ? 'Add / Scan QR' : 'คลิกหรือสแกน QR'}
                                            </a>
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Offline Inline Vector SVG QR Codes (Instant Render in Print & PDF) */}
                        {hasAnyQr && (
                            <div className="flex items-center gap-2 shrink-0">
                                {lineUrl && (
                                    <a
                                        href={lineUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={
                                            locale === 'en'
                                                ? 'Scan or click to add on LINE'
                                                : 'สแกนหรือคลิกเพื่อแอด LINE'
                                        }
                                        className="flex flex-col items-center p-1.5 rounded-lg border border-emerald-300 bg-emerald-50/50 hover:border-emerald-500 transition-colors"
                                    >
                                        <QrCodeSvg
                                            value={lineUrl}
                                            size={56}
                                            fgColor="#064e3b"
                                            className="w-[54px] h-[54px] rounded-sm bg-white"
                                            title="LINE QR Code"
                                        />
                                        <span className="mt-1 text-[9px] font-bold text-emerald-900 leading-none">
                                            {locale === 'en' ? 'Scan LINE' : 'สแกน LINE'}
                                        </span>
                                    </a>
                                )}

                                {portfolioOrigin && (
                                    <a
                                        href={portfolioOrigin}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={
                                            locale === 'en'
                                                ? 'Scan to view interactive demos'
                                                : 'สแกนดูเว็บ Portfolio และเดโมจริง'
                                        }
                                        className="flex flex-col items-center p-1.5 rounded-lg border border-indigo-300 bg-indigo-50/50 hover:border-indigo-500 transition-colors"
                                    >
                                        <QrCodeSvg
                                            value={portfolioOrigin}
                                            size={56}
                                            fgColor="#1e1b4b"
                                            className="w-[54px] h-[54px] rounded-sm bg-white"
                                            title="Portfolio QR Code"
                                        />
                                        <span className="mt-1 text-[9px] font-bold text-indigo-900 leading-none">
                                            {locale === 'en' ? 'Live Demos' : 'ดูเดโมจริง'}
                                        </span>
                                    </a>
                                )}
                            </div>
                        )}
                    </header>

                    {/* ZONE 2: CLEAN TWO-COLUMN BODY (Left Sidebar Credentials | Right Career Track) */}
                    <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-4 items-start">
                        {/* LEFT ZONE (4 Cols): Summary, Education, Core Skills & Work Philosophy */}
                        <aside className="md:col-span-4 print:col-span-4 rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-3.5">
                            {/* 1. Profile Summary */}
                            <section className="cv-avoid-break">
                                <h2 className={sidebarHeadingClass}>
                                    {locale === 'en' ? 'Profile Summary' : 'ประวัติย่อ'}
                                </h2>
                                <p className="text-[11px] leading-[1.6] text-slate-700 whitespace-pre-line">
                                    {intro}
                                </p>
                            </section>

                            {/* 2. Education (Synced from Real CV) */}
                            <section className="cv-avoid-break">
                                <h2 className={sidebarHeadingClass}>
                                    {locale === 'en' ? 'Education' : 'การศึกษา'}
                                </h2>
                                <div className="space-y-2">
                                    {DEFAULT_EDUCATION.map((edu) => (
                                        <div key={edu.id} className="space-y-0.5">
                                            <p className="text-[11.5px] font-bold text-slate-950 leading-snug">
                                                {locale === 'en' ? edu.degree_en : edu.degree}
                                            </p>
                                            <p className="text-[11px] font-semibold text-indigo-700 leading-snug">
                                                {locale === 'en' ? edu.major_en : edu.major}
                                            </p>
                                            <p className="text-[10.5px] text-slate-700 leading-snug">
                                                {locale === 'en' ? edu.institution_en : edu.institution}
                                            </p>
                                            <p className="text-[10px] font-semibold text-slate-500">
                                                {locale === 'en' ? edu.period_en : edu.period}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* 3. Core Skills */}
                            <section className="cv-avoid-break">
                                <h2 className={sidebarHeadingClass}>
                                    {locale === 'en' ? 'Core Skills' : 'ทักษะและเครื่องมือ'}
                                </h2>
                                <div className="space-y-2">
                                    {displayTechStack.map((group) => (
                                        <div key={group.id}>
                                            <p className="text-[10.5px] font-bold text-slate-900 mb-0.5">
                                                {getLocalizedText(
                                                    locale,
                                                    group.category,
                                                    group.category_en
                                                )}
                                            </p>
                                            <p className="text-[10.5px] text-slate-700 leading-snug">
                                                {(group.items || []).join(' · ')}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* 4. Work Philosophy (Tucked cleanly inside Sidebar — zero Page 3 spill!) */}
                            {philosophy && (
                                <section className="cv-avoid-break pt-2 border-t border-slate-200">
                                    <h2 className={sidebarHeadingClass}>
                                        {locale === 'en' ? 'Work Philosophy' : 'แนวคิดการทำงาน'}
                                    </h2>
                                    <p className="text-[10.5px] italic text-slate-700 leading-relaxed border-l-2 border-indigo-400 pl-2.5">
                                        {philosophy}
                                    </p>
                                </section>
                            )}
                        </aside>

                        {/* RIGHT ZONE (8 Cols): Structured Work Experience Timeline */}
                        <section className="md:col-span-8 print:col-span-8">
                            <div className="mb-2.5">
                                <h2 className={mainHeadingClass}>
                                    {locale === 'en' ? 'Work Experience' : 'ประสบการณ์การทำงาน'}
                                </h2>
                            </div>

                            <div className="space-y-3">
                                {displayExperiences.map((exp) => {
                                    const role = getLocalizedText(locale, exp.role, exp.role_en)
                                    const company = getLocalizedText(
                                        locale,
                                        exp.company,
                                        exp.company_en
                                    )
                                    const location = getLocalizedText(
                                        locale,
                                        exp.location,
                                        exp.location_en
                                    )
                                    const summary = getLocalizedText(
                                        locale,
                                        exp.summary,
                                        exp.summary_en
                                    )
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
                                    const typeLabel = getEmploymentTypeLabel(
                                        exp.employment_type,
                                        locale
                                    )

                                    return (
                                        <div
                                            key={exp.id}
                                            className={`cv-avoid-break rounded-lg border p-3 ${
                                                exp.is_current
                                                    ? 'border-indigo-200 bg-white border-l-[3.5px] border-l-indigo-600'
                                                    : 'border-slate-200 bg-white border-l-[3.5px] border-l-slate-400'
                                            }`}
                                        >
                                            {/* Role Title + Period */}
                                            <div className="flex flex-wrap sm:flex-nowrap print:flex-nowrap items-baseline justify-between gap-x-2 gap-y-0.5">
                                                <h3 className="text-[12.5px] font-bold text-slate-950 leading-snug">
                                                    {role}{' '}
                                                    <span className="text-[9.5px] font-semibold text-slate-500">
                                                        ({typeLabel})
                                                    </span>
                                                </h3>
                                                <span className="text-[10px] font-bold text-slate-700 tabular-nums whitespace-nowrap shrink-0">
                                                    {period}
                                                    {duration ? ` · ${duration}` : ''}
                                                </span>
                                            </div>

                                            {/* Company & Location */}
                                            <p className="text-[11.5px] font-semibold text-indigo-700 mt-0.5 mb-1">
                                                {company}
                                                {location ? (
                                                    <span className="font-normal text-slate-500">
                                                        {' '}
                                                        · {location}
                                                    </span>
                                                ) : null}
                                            </p>

                                            {/* 1-Line Summary */}
                                            {summary && (
                                                <p className="text-[11px] text-slate-700 leading-snug mb-1.5">
                                                    {summary}
                                                </p>
                                            )}

                                            {/* Structured Highlights */}
                                            {highlights.length > 0 && (
                                                <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-800 leading-[1.48]">
                                                    {highlights.map((item, idx) => {
                                                        const colonIdx = item.indexOf(':')
                                                        if (colonIdx > 0 && colonIdx < 42) {
                                                            return (
                                                                <li key={idx}>
                                                                    <strong className="text-slate-950">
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

                                            {/* Compact Tools Strip */}
                                            {exp.tech_used?.length > 0 && (
                                                <p className="mt-1.5 pt-1 border-t border-slate-100 text-[10px] font-medium text-slate-500">
                                                    <strong className="text-slate-700">
                                                        {locale === 'en' ? 'Tools' : 'เครื่องมือ'}:
                                                    </strong>{' '}
                                                    {exp.tech_used.join(' · ')}
                                                </p>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        </section>
                    </div>
                </div>

                {/* ==================== PAGE 2: SELECTED PROJECTS & CASE STUDIES ==================== */}
                {includeProjectsPage && displayProjects.length > 0 && (
                    <div className="cv-page-break mt-6 pt-5 border-t-2 border-dashed border-slate-200 print:mt-0 print:pt-0 print:border-0">
                        {/* Page 2 Header Strip */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2.5 border-b-2 border-slate-900">
                            <div>
                                <h2 className="text-[14px] font-extrabold text-slate-950 tracking-normal">
                                    {locale === 'en'
                                        ? 'Selected Projects & Case Studies'
                                        : 'ผลงานเด่นและกรณีศึกษา (Case Studies)'}
                                </h2>
                                <p className="text-[10px] text-slate-500">
                                    {fullName} · {headline}
                                </p>
                            </div>
                            <span className="text-[10px] font-semibold text-indigo-700">
                                {formatDisplayUrl(portfolioOrigin)} ·{' '}
                                {locale === 'en' ? 'Page 2 / 2' : 'หน้า 2 / 2'}
                            </span>
                        </div>

                        {/* Structured Project Case Study Cards (Sized cleanly so all 5 fit on 1 A4 Page) */}
                        <div className="space-y-2">
                            {displayProjects.map((project, index) => {
                                const title = getLocalizedText(
                                    locale,
                                    project.title,
                                    project.title_en
                                )
                                const subtitle = getLocalizedText(
                                    locale,
                                    project.subtitle,
                                    project.subtitle_en
                                )
                                const description = getLocalizedText(
                                    locale,
                                    project.description,
                                    project.description_en
                                )
                                const sections = parseProjectDescription(description, locale)
                                const category = resolveProjectCategory(project)
                                const categoryLabel = getProjectCategoryMeta(category, locale).label
                                const techList = expandRawTechTags(project)

                                return (
                                    <div
                                        key={project.id}
                                        className="cv-avoid-break rounded-lg border border-slate-200 bg-white p-2.5 border-l-[3.5px] border-l-indigo-600"
                                    >
                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded bg-indigo-50 border border-indigo-200 text-[9.5px] font-extrabold text-indigo-700">
                                                    0{index + 1}
                                                </span>
                                                <h3 className="text-[12px] font-bold text-slate-950 leading-snug">
                                                    {title}
                                                </h3>
                                                <span className="px-1.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[9px] font-semibold text-slate-700 leading-none">
                                                    {categoryLabel}
                                                </span>
                                            </div>

                                            {project.link_url && (
                                                <a
                                                    href={cleanExternalUrl(project.link_url)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-[10px] font-semibold text-indigo-700 underline shrink-0"
                                                >
                                                    {formatDisplayUrl(project.link_url)}
                                                </a>
                                            )}
                                        </div>

                                        {subtitle && (
                                            <p className="text-[10px] font-medium text-slate-600 mt-0.5 mb-1">
                                                {subtitle}
                                            </p>
                                        )}

                                        {sections.length > 0 ? (
                                            <div className="space-y-0.5 text-[10px] text-slate-700 leading-[1.38]">
                                                {sections.map((section) => {
                                                    const isImpact = section.def.key === 'impact'
                                                    return (
                                                        <p
                                                            key={section.def.key}
                                                            className={
                                                                isImpact
                                                                    ? 'mt-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-1 text-emerald-950 font-medium'
                                                                    : ''
                                                            }
                                                        >
                                                            <strong
                                                                className={
                                                                    isImpact
                                                                        ? 'text-emerald-900'
                                                                        : 'text-slate-900'
                                                                }
                                                            >
                                                                {section.def.label}:
                                                            </strong>{' '}
                                                            {section.cleanPoints.join(' · ')}
                                                        </p>
                                                    )
                                                })}
                                            </div>
                                        ) : (
                                            <p className="text-[10px] text-slate-700 leading-snug">
                                                {description}
                                            </p>
                                        )}

                                        {techList.length > 0 && (
                                            <p className="mt-1.5 pt-1 border-t border-slate-100 text-[9.5px] text-slate-500 font-medium">
                                                <strong className="text-slate-700">Stack:</strong>{' '}
                                                {techList.join(' · ')}
                                            </p>
                                        )}
                                    </div>
                                )
                            })}
                        </div>

                        {/* Subtle Print Footer Note */}
                        <footer className="mt-3 pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[9.5px] text-slate-500">
                            <span>
                                {locale === 'en'
                                    ? 'Interactive video demos & full portfolio available at'
                                    : 'ดูวิดีโอเดโมแบบอินเทอร์แอกทีฟและรายละเอียดเพิ่มเติมได้ที่'}{' '}
                                <a
                                    href={portfolioOrigin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-indigo-700 underline"
                                >
                                    {formatDisplayUrl(portfolioOrigin)}
                                </a>
                            </span>
                            <span>
                                {locale === 'en'
                                    ? 'Confidential enterprise names & internal domains omitted per NDA.'
                                    : 'สงวนชื่อองค์กรและโดเมนภายในตามข้อตกลงการรักษาความลับ (NDA)'}
                            </span>
                        </footer>
                    </div>
                )}
            </article>
        </div>
    )
}
