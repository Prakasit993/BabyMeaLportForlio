'use client'

import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion'
import Image from 'next/image'
import { useEffect, useState, useRef } from 'react'
import type { Profile } from '@/lib/types'
import { useLanguage } from '@/lib/context/language-context'

interface HeroProps {
    profile: Profile | null
}

export default function Hero({ profile }: HeroProps) {
    const { locale, t } = useLanguage()
    const [displayText, setDisplayText] = useState('')

    // Choose correct content based on locale with robust fallback
    const headline = locale === 'en'
        ? (profile?.headline_en || profile?.headline || 'Building Web Apps, Dashboards, and AI Automation')
        : (profile?.headline || profile?.headline_en || 'พัฒนา Web App, Dashboard และ AI Automation ให้ธุรกิจ')

    const tagline = locale === 'en'
        ? (profile?.tagline_en || profile?.tagline || 'From customer-facing products to internal tooling, I turn messy workflows into systems teams can manage and scale.')
        : (profile?.tagline || profile?.tagline_en || 'ตั้งแต่เว็บที่ลูกค้าใช้งาน ไปจนถึงเครื่องมือภายในองค์กร ผมเปลี่ยน workflow ที่ซับซ้อนให้เป็นระบบที่ทีมใช้งานและขยายต่อได้')

    const capabilityPills = locale === 'en'
        ? ['Web Applications', 'Realtime Dashboards', 'AI Agents', 'Automation Systems']
        : ['เว็บแอปพลิเคชัน', 'แดชบอร์ดเรียลไทม์', 'AI Agent', 'ระบบอัตโนมัติ']

    const containerRef = useRef<HTMLDivElement>(null)

    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)

    const springX = useSpring(mouseX, { stiffness: 100, damping: 30 })
    const springY = useSpring(mouseY, { stiffness: 100, damping: 30 })
    const spotlightX = useMotionTemplate`${springX}px`
    const spotlightY = useMotionTemplate`${springY}px`

    // Typewriter effect
    useEffect(() => {
        let i = 0
        setDisplayText('') // Reset on headline change
        const timer = setInterval(() => {
            setDisplayText(headline.slice(0, i))
            i++
            if (i > headline.length) clearInterval(timer)
        }, 50)
        return () => clearInterval(timer)
    }, [headline])

    // Mouse movement
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!containerRef.current) return
            const { left, top } = containerRef.current.getBoundingClientRect()
            mouseX.set(e.clientX - left)
            mouseY.set(e.clientY - top)
        }

        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [mouseX, mouseY])

    // Avatar interactive states and motion values
    const [isHovered, setIsHovered] = useState(false)
    const avatarRef = useRef<HTMLDivElement>(null)
    const avatarX = useMotionValue(0)
    const avatarY = useMotionValue(0)
    const scaleValue = useMotionValue(1)
    const glowScaleValue = useMotionValue(1)
    const glowOpacityValue = useMotionValue(0.25)

    const rotateX = useSpring(avatarY, { stiffness: 150, damping: 15 })
    const rotateY = useSpring(avatarX, { stiffness: 150, damping: 15 })
    const avatarScale = useSpring(scaleValue, { stiffness: 150, damping: 15 })
    const glowScale = useSpring(glowScaleValue, { stiffness: 150, damping: 15 })
    const glowOpacity = useSpring(glowOpacityValue, { stiffness: 150, damping: 15 })

    const handleMouseMoveAvatar = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!avatarRef.current) return
        const rect = avatarRef.current.getBoundingClientRect()
        const width = rect.width
        const height = rect.height
        const posX = (e.clientX - rect.left) / width - 0.5
        const posY = (e.clientY - rect.top) / height - 0.5
        avatarX.set(posX * 24)
        avatarY.set(-posY * 24)
    }

    const handleMouseEnterAvatar = () => {
        setIsHovered(true)
        scaleValue.set(1.08)
        glowScaleValue.set(1.2)
        glowOpacityValue.set(0.6)
    }

    const handleMouseLeaveAvatar = () => {
        setIsHovered(false)
        scaleValue.set(1)
        avatarX.set(0)
        avatarY.set(0)
        glowScaleValue.set(1)
        glowOpacityValue.set(0.25)
    }

    return (
        <motion.section
            id="home"
            ref={containerRef}
            className="min-h-screen flex flex-col justify-start md:justify-center items-center text-center px-4 sm:px-6 pt-28 md:pt-32 pb-20 relative spotlight-area"
            style={{
                '--mouse-x': spotlightX,
                '--mouse-y': spotlightY,
            } as any}
        >
            {/* Mouse Spotlight */}
            <div className="spotlight"></div>

            <div className="relative z-20 w-full max-w-6xl mx-auto flex flex-col items-center">
                {/* Avatar with float animation */}
                {profile?.avatar_url && (
                    <motion.div
                        ref={avatarRef}
                        initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20,
                            delay: 0.2
                        }}
                        style={{
                            rotateX,
                            rotateY,
                            scale: avatarScale,
                            transformStyle: "preserve-3d"
                        }}
                        onMouseMove={handleMouseMoveAvatar}
                        onMouseEnter={handleMouseEnterAvatar}
                        onMouseLeave={handleMouseLeaveAvatar}
                        className="mb-8 md:mb-10 relative cursor-pointer select-none avatar-float"
                    >
                        {/* Spinning outer ring 1 (clockwise) */}
                        <motion.div
                            className="absolute -inset-2 rounded-full bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)] opacity-70 blur-[1px]"
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                            style={{ transformStyle: "preserve-3d", transform: "translateZ(-5px)" }}
                        />

                        {/* Spinning outer ring 2 (counter-clockwise, different gradient, slightly delayed) */}
                        <motion.div
                            className="absolute -inset-2 rounded-full bg-gradient-to-l from-[var(--accent-tertiary)] via-[var(--accent-secondary)] to-[var(--accent-primary)] opacity-40 blur-[4px]"
                            animate={{ rotate: -360 }}
                            transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
                            style={{ transformStyle: "preserve-3d", transform: "translateZ(-8px)" }}
                        />

                        {/* Main Avatar Container */}
                        <div 
                            className="relative w-40 h-40 sm:w-48 sm:h-48 md:w-56 md:h-56 rounded-full p-1.5 bg-gradient-to-br from-[var(--accent-primary)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)] shadow-2xl"
                            style={{ transformStyle: "preserve-3d", transform: "translateZ(10px)" }}
                        >
                            <div className="w-full h-full rounded-full overflow-hidden bg-[var(--bg-primary)] p-1 select-none pointer-events-none" onContextMenu={(e) => e.preventDefault()}>
                                <Image
                                    src={profile.avatar_url}
                                    alt={profile.full_name || 'Profile'}
                                    fill
                                    className="object-cover rounded-full select-none pointer-events-none"
                                    priority
                                    draggable={false}
                                    onContextMenu={(e) => e.preventDefault()}
                                    style={{ WebkitTouchCallout: 'none' }}
                                />
                            </div>
                        </div>

                        {/* Interactive floating particles (rendered on hover) */}
                        <div className="absolute inset-0 pointer-events-none" style={{ transformStyle: "preserve-3d", transform: "translateZ(5px)" }}>
                            {/* Particle 1 */}
                            <motion.div
                                className="absolute w-3 h-3 rounded-full bg-[var(--accent-primary)] blur-[1px]"
                                style={{ top: "10%", left: "10%" }}
                                animate={isHovered ? { x: -20, y: -20, scale: [0, 1.2, 0], opacity: [0, 0.8, 0] } : { x: 0, y: 0, scale: 0, opacity: 0 }}
                                transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
                            />
                            {/* Particle 2 */}
                            <motion.div
                                className="absolute w-2.5 h-2.5 rounded-full bg-[var(--accent-secondary)] blur-[1px]"
                                style={{ top: "15%", right: "10%" }}
                                animate={isHovered ? { x: 25, y: -20, scale: [0, 1.2, 0], opacity: [0, 0.8, 0] } : { x: 0, y: 0, scale: 0, opacity: 0 }}
                                transition={{ repeat: Infinity, duration: 2.5, ease: "easeOut", delay: 0.3 }}
                            />
                            {/* Particle 3 */}
                            <motion.div
                                className="absolute w-3 h-3 rounded-full bg-[var(--accent-tertiary)] blur-[1px]"
                                style={{ bottom: "10%", left: "15%" }}
                                animate={isHovered ? { x: -25, y: 25, scale: [0, 1.2, 0], opacity: [0, 0.8, 0] } : { x: 0, y: 0, scale: 0, opacity: 0 }}
                                transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut", delay: 0.5 }}
                            />
                            {/* Particle 4 */}
                            <motion.div
                                className="absolute w-2 h-2 rounded-full bg-white blur-[0.5px]"
                                style={{ bottom: "15%", right: "15%" }}
                                animate={isHovered ? { x: 20, y: 20, scale: [0, 1.5, 0], opacity: [0, 0.9, 0] } : { x: 0, y: 0, scale: 0, opacity: 0 }}
                                transition={{ repeat: Infinity, duration: 1.8, ease: "easeOut", delay: 0.1 }}
                            />
                        </div>

                        {/* Floating decoration orb behind avatar */}
                        <motion.div 
                            className="absolute -inset-8 bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] blur-3xl -z-10 rounded-full"
                            style={{
                                scale: glowScale,
                                opacity: glowOpacity,
                                transformStyle: "preserve-3d", 
                                transform: "translateZ(-15px)"
                            }}
                        />
                    </motion.div>
                )}

                {/* Title with Typewriter */}
                <div className="min-h-[180px] sm:min-h-[220px] md:min-h-[300px] mb-3 md:mb-4 w-full max-w-[1100px]">
                    <h1 className="text-[clamp(2.2rem,8vw,6rem)] font-extrabold gradient-text-flow leading-[1.02] tracking-tight px-1 sm:px-4 antialiased text-balance">
                        {displayText}
                        <span className="animate-pulse border-r-4 border-[var(--accent-primary)] opacity-50 align-middle ml-1">&nbsp;</span>
                    </h1>
                </div>

                {/* Full Name (Subtitle) */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.8 }}
                    className="text-base sm:text-xl md:text-2xl gradient-text-flow mb-4 md:mb-5 font-bold tracking-tight"
                >
                    {profile?.full_name || 'Business Solution Architect'}
                </motion.p>

                {/* Tagline */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 1.2 }}
                    className="w-full max-w-3xl mx-auto px-1 sm:px-4 mb-8 md:mb-10 mt-3 md:mt-4"
                >
                    <div className="glass-card px-5 sm:px-8 py-5 sm:py-6 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--accent-primary)]/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                        <p className="text-sm sm:text-base md:text-lg text-[var(--accent-tertiary)] leading-relaxed font-medium">
                            &quot;{tagline}&quot;
                        </p>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 1.3 }}
                    className="w-full max-w-4xl mx-auto px-1 sm:px-4 mb-8 md:mb-10"
                >
                    <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3">
                        {capabilityPills.map((pill) => (
                            <span
                                key={pill}
                                className="px-3.5 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] sm:text-xs font-semibold tracking-[0.18em] uppercase text-[var(--text-secondary)]"
                            >
                                {pill}
                            </span>
                        ))}
                    </div>
                </motion.div>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 1.4 }}
                    className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-8 md:mb-10"
                >
                    <a
                        href="#portfolio"
                        className="min-w-[140px] px-6 sm:px-8 py-2.5 sm:py-3 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white font-semibold rounded-[20px] hover:-translate-y-1.5 hover:shadow-[0_8px_30px_rgba(99,102,241,0.4)] active:scale-95 transition-all duration-300 text-sm sm:text-base"
                    >
                        {t('hero.view_work')}
                    </a>
                    <a
                        href={profile?.email ? `mailto:${profile.email}` : '#contact'}
                        className="min-w-[140px] px-6 sm:px-8 py-2.5 sm:py-3 glass-card text-[var(--text-primary)] font-semibold rounded-[20px] hover:border-[var(--accent-primary)]/40 hover:-translate-y-1.5 active:scale-95 transition-all duration-300 text-sm sm:text-base flex items-center justify-center"
                    >
                        {t('hero.contact')}
                    </a>
                </motion.div>

                {/* Social Links */}
                {profile?.social_links && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 1.6 }}
                        className="flex gap-4 sm:gap-5 mt-2"
                    >
                    {profile.social_links.github && (
                        <a
                            href={profile.social_links.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="GitHub profile"
                            className="p-3 sm:p-3.5 glass-card rounded-[20px] hover:text-[var(--accent-primary)] hover:border-[var(--accent-primary)]/40 hover:-translate-y-1.5 active:scale-95 transition-all text-[var(--text-secondary)]"
                        >
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                            </svg>
                        </a>
                    )}
                    {profile.social_links.linkedin && (
                        <a
                            href={profile.social_links.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="LinkedIn profile"
                            className="p-3 sm:p-3.5 glass-card rounded-[20px] hover:text-[var(--accent-primary)] hover:border-[var(--accent-primary)]/40 hover:-translate-y-1.5 active:scale-95 transition-all text-[var(--text-secondary)]"
                        >
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                            </svg>
                        </a>
                    )}
                    {profile.email && (
                        <a
                            href={`mailto:${profile.email}`}
                            aria-label="Send email"
                            className="p-3 sm:p-3.5 glass-card rounded-[20px] hover:text-[var(--accent-primary)] hover:border-[var(--accent-primary)]/40 hover:-translate-y-1.5 active:scale-95 transition-all text-[var(--text-secondary)]"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </a>
                    )}
                    </motion.div>
                )}
            </div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2, duration: 1 }}
                className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2 z-20 group cursor-pointer"
                onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
            >
                <span className="text-[10px] font-bold tracking-[0.3em] uppercase opacity-60 group-hover:opacity-100 transition-opacity duration-500 text-[var(--text-primary)] mb-1">
                    {t('hero.scroll')}
                </span>

                <div className="relative">
                    {/* Mouse Frame */}
                    <div className="w-6 h-10 border-2 border-[var(--text-muted)] rounded-full flex justify-center p-1.5 bg-[var(--bg-glass)] backdrop-blur-md group-hover:border-[var(--accent-primary)]/70 transition-colors duration-500">
                        {/* Animated Wheel */}
                        <motion.div
                            animate={{
                                y: [0, 14, 0],
                                opacity: [0, 1, 0]
                            }}
                            transition={{
                                repeat: Infinity,
                                duration: 2,
                                ease: "easeInOut"
                            }}
                            className="w-1 h-2 bg-gradient-to-b from-[var(--accent-primary)] to-[var(--accent-secondary)] rounded-full shadow-[0_0_8px_var(--accent-primary)]"
                        ></motion.div>
                    </div>

                    {/* Subtle Glow behind mouse */}
                    <div className="absolute inset-0 bg-[var(--accent-primary)]/10 blur-xl rounded-full -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                </div>

                {/* Pulsing Chevrons */}
                <div className="flex flex-col items-center -mt-1 scale-75">
                    <motion.svg
                        animate={{ y: [0, 5, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 1.5, delay: 0 }}
                        className="w-4 h-4 text-[var(--accent-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </motion.svg>
                </div>
            </motion.div>
        </motion.section>
    )
}
