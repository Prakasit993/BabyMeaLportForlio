'use client'

import {
    motion,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react'
import type { Profile } from '@/lib/types'
import { useLanguage } from '@/lib/context/language-context'
import { buildDownloadHref, formatLineUrl, getLocalizedText } from '@/lib/format'
import Magnetic from '@/components/fx/Magnetic'
import {
    ArrowRightIcon,
    BrandMailIcon,
    DownloadIcon,
    FileTextIcon,
    GitHubIcon,
    LineIcon,
    LinkedInIcon,
    MailIcon,
} from '@/components/Icons'

interface HeroProps {
    profile: Profile | null
}

const DECODE_GLYPHS = '01<>/#*_+=~'

export default function Hero({ profile }: HeroProps) {
    const { locale, t } = useLanguage()
    const prefersReducedMotion = useReducedMotion()

    const headline = getLocalizedText(
        locale,
        profile?.headline,
        profile?.headline_en,
        locale === 'en'
            ? 'Building Web Apps, Dashboards, and AI Automation'
            : 'พัฒนา Web App, Dashboard และ AI Automation ให้ธุรกิจ'
    )

    const fullName = getLocalizedText(
        locale,
        profile?.full_name,
        profile?.full_name_en,
        'Business Solution Architect'
    )

    const tagline = getLocalizedText(
        locale,
        profile?.tagline,
        profile?.tagline_en,
        locale === 'en'
            ? 'From customer-facing products to internal tooling, I turn messy workflows into systems teams can manage and scale.'
            : 'ตั้งแต่เว็บที่ลูกค้าใช้งาน ไปจนถึงเครื่องมือภายในองค์กร ผมเปลี่ยน workflow ที่ซับซ้อนให้เป็นระบบที่ทีมใช้งานและขยายต่อได้'
    )

    const capabilityPills =
        locale === 'en'
            ? ['Web Applications', 'Realtime Dashboards', 'AI Agents', 'Workflow Automation']
            : ['เว็บแอปพลิเคชัน', 'แดชบอร์ดเรียลไทม์', 'AI Agent', 'ระบบอัตโนมัติ']

    const [decodedText, setDecodedText] = useState(headline)
    const [isDecoding, setIsDecoding] = useState(false)
    const [isFinePointer, setIsFinePointer] = useState(false)
    const containerRef = useRef<HTMLElement>(null)

    // Scroll-linked subtle parallax fade
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end start'],
    })
    const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 64])
    const parallaxOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2])

    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)
    const springX = useSpring(mouseX, { stiffness: 120, damping: 28 })
    const springY = useSpring(mouseY, { stiffness: 120, damping: 28 })
    const spotlightX = useMotionTemplate`${springX}px`
    const spotlightY = useMotionTemplate`${springY}px`

    // Cyber-decode kinetic reveal (fast & crisp, also plays smoothly on TH <-> EN switch)
    useEffect(() => {
        if (prefersReducedMotion) {
            setDecodedText(headline)
            setIsDecoding(false)
            return
        }

        const chars = Array.from(headline)
        let revealProgress = 0
        setIsDecoding(true)

        const timer = window.setInterval(() => {
            revealProgress += 1.25
            const lockedCount = Math.floor(revealProgress)

            if (lockedCount >= chars.length) {
                setDecodedText(headline)
                setIsDecoding(false)
                window.clearInterval(timer)
                return
            }

            const trailingEdge = Math.min(chars.length, lockedCount + 3)
            let next = chars.slice(0, lockedCount).join('')
            for (let i = lockedCount; i < trailingEdge; i++) {
                const ch = chars[i]
                next += ch === ' ' ? ' ' : DECODE_GLYPHS[(i + lockedCount) % DECODE_GLYPHS.length]
            }
            setDecodedText(next)
        }, 24)

        return () => window.clearInterval(timer)
    }, [headline, prefersReducedMotion])

    // Only track pointer spotlight on desktop fine-pointer devices
    useEffect(() => {
        const mediaQuery = window.matchMedia('(pointer: fine)')
        setIsFinePointer(mediaQuery.matches)

        if (!mediaQuery.matches || prefersReducedMotion) return

        const handleMouseMove = (event: MouseEvent) => {
            if (!containerRef.current) return
            const rect = containerRef.current.getBoundingClientRect()
            mouseX.set(event.clientX - rect.left)
            mouseY.set(event.clientY - rect.top)
        }

        window.addEventListener('mousemove', handleMouseMove, { passive: true })
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [mouseX, mouseY, prefersReducedMotion])

    // Subtle 3D tilt on avatar for desktop hover
    const avatarRef = useRef<HTMLDivElement>(null)
    const avatarX = useMotionValue(0)
    const avatarY = useMotionValue(0)
    const scaleValue = useMotionValue(1)
    const rotateX = useSpring(avatarY, { stiffness: 180, damping: 20 })
    const rotateY = useSpring(avatarX, { stiffness: 180, damping: 20 })
    const avatarScale = useSpring(scaleValue, { stiffness: 180, damping: 20 })

    const handleMouseMoveAvatar = (event: ReactMouseEvent<HTMLDivElement>) => {
        if (!isFinePointer || prefersReducedMotion || !avatarRef.current) return
        const rect = avatarRef.current.getBoundingClientRect()
        const posX = (event.clientX - rect.left) / rect.width - 0.5
        const posY = (event.clientY - rect.top) / rect.height - 0.5
        avatarX.set(posX * 20)
        avatarY.set(-posY * 20)
    }

    const handleMouseEnterAvatar = () => {
        if (!isFinePointer || prefersReducedMotion) return
        scaleValue.set(1.06)
    }

    const handleMouseLeaveAvatar = () => {
        scaleValue.set(1)
        avatarX.set(0)
        avatarY.set(0)
    }

    const lineUrl = formatLineUrl(profile?.social_links?.line)
    const hasSocialLinks = Boolean(
        profile?.social_links?.github ||
            profile?.social_links?.linkedin ||
            profile?.email ||
            lineUrl
    )

    const spotlightStyle = {
        '--mouse-x': spotlightX,
        '--mouse-y': spotlightY,
    } as CSSProperties

    const scrollToNextSection = () => {
        const nextEl = document.getElementById('impact') || document.getElementById('introduction')
        if (nextEl) {
            nextEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })
        } else {
            window.scrollTo({
                top: window.innerHeight,
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
            })
        }
    }

    return (
        <motion.section
            id="home"
            ref={containerRef}
            className="min-h-[100dvh] flex flex-col justify-center items-center text-center px-4 sm:px-6 pt-24 sm:pt-28 pb-12 sm:pb-16 relative spotlight-area"
            style={spotlightStyle}
        >
            {isFinePointer && !prefersReducedMotion && (
                <div className="spotlight" aria-hidden="true" />
            )}

            <motion.div
                style={prefersReducedMotion ? undefined : { y: parallaxY, opacity: parallaxOpacity }}
                className="relative z-20 w-full max-w-5xl mx-auto flex flex-col items-center"
            >
                {/* Availability Status Pill with Subtle Shimmer */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="relative overflow-hidden inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-semibold tracking-wide mb-11 sm:mb-12 shadow-[0_0_24px_rgba(16,185,129,0.14)]"
                >
                    <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                        {!prefersReducedMotion && (
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        )}
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                    </span>
                    <span>{t('hero.available')}</span>
                </motion.div>

                {/* Avatar with Orbital Tech Rings */}
                {profile?.avatar_url && (
                    <motion.div
                        ref={avatarRef}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 240, damping: 22, delay: 0.08 }}
                        style={
                            isFinePointer && !prefersReducedMotion
                                ? { rotateX, rotateY, scale: avatarScale, transformStyle: 'preserve-3d' }
                                : undefined
                        }
                        onMouseMove={handleMouseMoveAvatar}
                        onMouseEnter={handleMouseEnterAvatar}
                        onMouseLeave={handleMouseLeaveAvatar}
                        className="mb-9 sm:mb-10 relative select-none avatar-float"
                    >
                        {/* Outer Orbital Ring 1 (Clockwise + Cyan Satellite Node) */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-5 sm:-inset-6 rounded-full border border-dashed border-indigo-400/30 fx-orbit-cw"
                        >
                            <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
                        </div>

                        {/* Outer Orbital Ring 2 (Counter-clockwise + Violet Satellite Node) */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-7 sm:-inset-8 rounded-full border border-white/[0.07] fx-orbit-ccw"
                        >
                            <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_10px_#a78bfa]" />
                            <span className="absolute top-1/2 -right-[3px] -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-indigo-300/80 shadow-[0_0_8px_#818cf8]" />
                        </div>

                        {/* Rotating luminous aura border */}
                        <motion.div
                            aria-hidden="true"
                            className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)] opacity-75 blur-[2px]"
                            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 9, ease: 'linear' }}
                        />

                        <div className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 rounded-full p-[3px] bg-gradient-to-br from-cyan-400 via-indigo-500 to-violet-500 shadow-[0_0_40px_rgba(99,102,241,0.38)]">
                            <div
                                className="relative w-full h-full rounded-full overflow-hidden bg-[#0a0e24] select-none"
                                onContextMenu={(e) => e.preventDefault()}
                            >
                                <Image
                                    src={profile.avatar_url}
                                    alt={fullName}
                                    fill
                                    sizes="(max-width: 640px) 128px, (max-width: 768px) 160px, 176px"
                                    className="object-cover object-top rounded-full select-none pointer-events-none contrast-[1.03] saturate-[1.04]"
                                    priority
                                    draggable={false}
                                />
                                {/* Subtle Cosmic Studio Rim Sheen & Edge Vignette */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-[#070815]/35 via-transparent to-cyan-300/12 shadow-[inset_0_0_22px_rgba(7,8,21,0.52)] ring-1 ring-inset ring-white/20"
                                />
                            </div>
                        </div>

                        <div
                            aria-hidden="true"
                            className="absolute -inset-8 bg-gradient-to-br from-indigo-500/30 via-violet-500/20 to-cyan-400/20 blur-3xl -z-10 rounded-full"
                        />
                    </motion.div>
                )}

                {/* Full Name Eyebrow */}
                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.12 }}
                    className="text-lg sm:text-xl md:text-2xl font-bold tracking-wide text-white mb-3"
                >
                    {fullName}
                </motion.p>

                {/* Main Headline with Cyber-Decode Kinetic Reveal */}
                <div className="w-full max-w-4xl mb-4">
                    <h1
                        aria-label={headline}
                        className="text-[clamp(1.85rem,4.8vw,3.85rem)] font-extrabold leading-[1.22] tracking-tight text-balance pb-1 min-h-[1.35em]"
                    >
                        <span className="gradient-text-flow" aria-hidden="true">
                            {decodedText}
                        </span>
                        {isDecoding && (
                            <span
                                aria-hidden="true"
                                className="inline-block w-[3px] h-[0.88em] bg-[var(--accent-tertiary)] align-middle ml-1.5 animate-pulse rounded-full shadow-[0_0_12px_#22d3ee]"
                            />
                        )}
                    </h1>
                </div>

                {/* Tagline */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.22 }}
                    className="w-full max-w-2xl mx-auto mb-7"
                >
                    <p className="text-sm sm:text-base md:text-lg text-[var(--text-secondary)] leading-relaxed font-normal px-2">
                        {tagline}
                    </p>
                </motion.div>

                {/* Interactive Capability Pills */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.28 }}
                    className="flex flex-wrap justify-center gap-2 sm:gap-2.5 max-w-3xl mx-auto mb-8"
                >
                    {capabilityPills.map((pill) => (
                        <span
                            key={pill}
                            className="px-3.5 py-1.5 rounded-full bg-white/[0.045] border border-white/10 text-xs font-medium text-slate-300 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-white hover:-translate-y-0.5 transition-all duration-200 cursor-default"
                        >
                            {pill}
                        </span>
                    ))}
                </motion.div>

                {/* Magnetic Primary, Secondary & Resume CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.34 }}
                    className="flex flex-wrap items-center justify-center gap-3 sm:gap-3.5 mb-8"
                >
                    <Magnetic strength={0.22}>
                        <a
                            href="#portfolio"
                            className="fx-btn-shimmer relative overflow-hidden min-h-[48px] min-w-[162px] px-6 py-3 bg-gradient-to-r from-[var(--accent-primary)] via-violet-500 to-indigo-500 text-white font-semibold rounded-full shadow-[0_8px_28px_rgba(99,102,241,0.42)] hover:shadow-[0_14px_38px_rgba(99,102,241,0.58)] active:scale-[0.97] transition-all duration-200 text-sm sm:text-base inline-flex items-center justify-center gap-2 group"
                        >
                            <span>{t('hero.view_work')}</span>
                            <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                        </a>
                    </Magnetic>

                    <Magnetic strength={0.2}>
                        <a
                            href="#contact"
                            className="min-h-[48px] min-w-[144px] px-6 py-3 glass-card text-white font-semibold rounded-full hover:border-indigo-400/55 hover:bg-white/[0.08] active:scale-[0.97] transition-all duration-200 text-sm sm:text-base inline-flex items-center justify-center gap-2"
                        >
                            <MailIcon className="w-4 h-4 text-[var(--accent-tertiary)]" />
                            <span>{t('hero.contact')}</span>
                        </a>
                    </Magnetic>

                    <Magnetic strength={0.2}>
                        {profile?.social_links?.resume_url ? (
                            <a
                                href={buildDownloadHref(
                                    profile.social_links.resume_url,
                                    profile.social_links.resume_filename || `${fullName}-Resume.pdf`
                                )}
                                className="min-h-[48px] px-5 py-3 rounded-full bg-white/[0.045] border border-white/12 text-slate-200 hover:text-white hover:border-cyan-400/50 hover:bg-cyan-500/10 active:scale-[0.97] transition-all duration-200 text-sm font-semibold inline-flex items-center justify-center gap-2"
                            >
                                <DownloadIcon className="w-4 h-4 text-[var(--accent-tertiary)]" />
                                <span>{t('hero.download_resume')}</span>
                            </a>
                        ) : (
                            <Link
                                href="/resume"
                                className="min-h-[48px] px-5 py-3 rounded-full bg-white/[0.045] border border-white/12 text-slate-200 hover:text-white hover:border-cyan-400/50 hover:bg-cyan-500/10 active:scale-[0.97] transition-all duration-200 text-sm font-semibold inline-flex items-center justify-center gap-2"
                            >
                                <FileTextIcon className="w-4 h-4 text-[var(--accent-tertiary)]" />
                                <span>{t('hero.view_resume')}</span>
                            </Link>
                        )}
                    </Magnetic>
                </motion.div>

                {/* Magnetic Social Links */}
                {hasSocialLinks && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                        className="flex items-center justify-center gap-3.5"
                    >
                        {profile?.social_links?.github && (
                            <Magnetic strength={0.28}>
                                <a
                                    href={profile.social_links.github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="GitHub profile"
                                    title="GitHub"
                                    className="group relative w-12 h-12 rounded-2xl flex items-center justify-center backdrop-blur-md ring-1 ring-inset ring-white/10 bg-gradient-to-b from-white/[0.10] to-white/[0.03] border border-white/15 hover:border-white/40 hover:from-white/[0.18] hover:to-white/[0.06] hover:shadow-[0_8px_28px_rgba(226,232,240,0.2)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                                >
                                    <GitHubIcon
                                        branded
                                        className="w-[22px] h-[22px] transition-transform duration-200 group-hover:scale-110"
                                    />
                                    <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#0b1026]/95 border border-white/12 text-[10px] font-medium tracking-wide text-slate-200 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 whitespace-nowrap shadow-lg">
                                        GitHub
                                    </span>
                                </a>
                            </Magnetic>
                        )}
                        {profile?.social_links?.linkedin && (
                            <Magnetic strength={0.28}>
                                <a
                                    href={profile.social_links.linkedin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="LinkedIn profile"
                                    title="LinkedIn"
                                    className="group relative w-12 h-12 rounded-2xl flex items-center justify-center backdrop-blur-md ring-1 ring-inset ring-white/10 bg-gradient-to-b from-[#0A66C2]/22 to-[#0A66C2]/[0.06] border border-[#0A66C2]/40 hover:border-[#38BDF8]/70 hover:from-[#0A66C2]/32 hover:to-[#0A66C2]/14 hover:shadow-[0_8px_28px_rgba(10,102,194,0.45)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                                >
                                    <LinkedInIcon
                                        branded
                                        className="w-[22px] h-[22px] transition-transform duration-200 group-hover:scale-110"
                                    />
                                    <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#0b1026]/95 border border-white/12 text-[10px] font-medium tracking-wide text-slate-200 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 whitespace-nowrap shadow-lg">
                                        LinkedIn
                                    </span>
                                </a>
                            </Magnetic>
                        )}
                        {lineUrl && (
                            <Magnetic strength={0.28}>
                                <a
                                    href={lineUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="LINE contact"
                                    title="LINE"
                                    className="group relative w-12 h-12 rounded-2xl flex items-center justify-center backdrop-blur-md ring-1 ring-inset ring-white/10 bg-gradient-to-b from-[#06C755]/22 to-[#06C755]/[0.06] border border-[#06C755]/40 hover:border-[#34D399]/70 hover:from-[#06C755]/32 hover:to-[#06C755]/14 hover:shadow-[0_8px_28px_rgba(6,199,85,0.42)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                                >
                                    <LineIcon
                                        branded
                                        className="w-[25px] h-[25px] transition-transform duration-200 group-hover:scale-110"
                                    />
                                    <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#0b1026]/95 border border-white/12 text-[10px] font-medium tracking-wide text-slate-200 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 whitespace-nowrap shadow-lg">
                                        LINE
                                    </span>
                                </a>
                            </Magnetic>
                        )}
                        {profile?.email && (
                            <Magnetic strength={0.28}>
                                <a
                                    href={`mailto:${profile.email}`}
                                    aria-label="Send email"
                                    title="Email"
                                    className="group relative w-12 h-12 rounded-2xl flex items-center justify-center backdrop-blur-md ring-1 ring-inset ring-white/10 bg-gradient-to-b from-cyan-400/20 via-indigo-500/12 to-violet-500/[0.06] border border-cyan-400/35 hover:border-cyan-300/70 hover:from-cyan-400/30 hover:to-violet-500/18 hover:shadow-[0_8px_28px_rgba(56,189,248,0.38)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                                >
                                    <BrandMailIcon className="w-[23px] h-[23px] transition-transform duration-200 group-hover:scale-110" />
                                    <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#0b1026]/95 border border-white/12 text-[10px] font-medium tracking-wide text-slate-200 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 whitespace-nowrap shadow-lg">
                                        Email
                                    </span>
                                </a>
                            </Magnetic>
                        )}
                    </motion.div>
                )}
            </motion.div>

            {/* Accessible Scroll Indicator Button */}
            <motion.button
                type="button"
                onClick={scrollToNextSection}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.65, duration: 0.5 }}
                aria-label={t('hero.scroll')}
                className="relative z-20 mt-8 sm:mt-10 inline-flex flex-col items-center gap-2 text-[var(--text-muted)] hover:text-white transition-colors cursor-pointer group"
            >
                <span className="text-[11px] font-semibold tracking-[0.22em] uppercase">
                    {t('hero.scroll')}
                </span>
                <span className="w-5 h-8 border border-white/25 rounded-full flex justify-center p-1 group-hover:border-[var(--accent-tertiary)] group-hover:shadow-[0_0_16px_rgba(34,211,238,0.3)] transition-all">
                    <motion.span
                        animate={prefersReducedMotion ? undefined : { y: [0, 10, 0], opacity: [0.35, 1, 0.35] }}
                        transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                        className="w-1 h-2 bg-[var(--accent-tertiary)] rounded-full"
                    />
                </span>
            </motion.button>
        </motion.section>
    )
}
