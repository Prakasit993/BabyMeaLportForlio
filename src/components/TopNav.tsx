'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage } from '@/lib/context/language-context'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import BrandLogo from '@/components/BrandLogo'
import { CloseIcon, MenuIcon } from '@/components/Icons'

const SECTION_IDS = [
    'home',
    'introduction',
    'experience',
    'portfolio',
    'tech-stack',
    'contact',
] as const
type SectionId = (typeof SECTION_IDS)[number]

export default function TopNav() {
    const { locale, t } = useLanguage()
    const [activeSection, setActiveSection] = useState<SectionId>('home')
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)

    const links = useMemo(
        () => [
            { id: 'home' as SectionId, href: '#home', label: t('nav.home') },
            { id: 'introduction' as SectionId, href: '#introduction', label: t('nav.about') },
            { id: 'experience' as SectionId, href: '#experience', label: t('nav.experience') },
            { id: 'portfolio' as SectionId, href: '#portfolio', label: t('nav.portfolio') },
            { id: 'tech-stack' as SectionId, href: '#tech-stack', label: t('nav.tech') },
            { id: 'contact' as SectionId, href: '#contact', label: t('nav.contact') },
        ],
        [t]
    )

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 24)
        }
        handleScroll()
        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    useEffect(() => {
        const elements = SECTION_IDS
            .map((id) => document.getElementById(id))
            .filter((el): el is HTMLElement => el !== null)

        if (elements.length === 0) return

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

                if (visible[0]?.target.id) {
                    setActiveSection(visible[0].target.id as SectionId)
                }
            },
            {
                rootMargin: '-25% 0px -55% 0px',
                threshold: [0.1, 0.25, 0.5],
            }
        )

        elements.forEach((el) => observer.observe(el))
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        if (!mobileMenuOpen) return
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setMobileMenuOpen(false)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [mobileMenuOpen])

    return (
        <>
            <a href="#main-content" className="skip-link">
                {t('a11y.skip_to_content')}
            </a>

            {/* Desktop Unified Floating Navigation */}
            <header className="fixed top-4 inset-x-0 z-50 px-4 pointer-events-none">
                <div className="max-w-5xl mx-auto flex items-center justify-center">
                    <nav
                        aria-label="Primary navigation"
                        className={`pointer-events-auto hidden md:flex items-center gap-1.5 px-2.5 py-2 rounded-full border backdrop-blur-2xl transition-all duration-300 ${
                            scrolled
                                ? 'bg-[#0b0e22]/85 border-white/15 shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
                                : 'bg-[#0b0e22]/60 border-white/10 shadow-[0_8px_28px_rgba(0,0,0,0.28)]'
                        }`}
                    >
                        <a
                            href="#home"
                            aria-label={locale === 'en' ? 'Prakasit Home' : 'ประกาศิต หน้าแรก'}
                            className="inline-flex items-center justify-center rounded-full p-0.5 hover:scale-105 transition-transform"
                        >
                            <BrandLogo className="w-7 h-7" />
                        </a>

                        <span className="h-5 w-px bg-white/10 mx-1" aria-hidden="true" />

                        <div className="flex items-center gap-1">
                            {links.map((link) => {
                                const isActive = activeSection === link.id
                                return (
                                    <a
                                        key={link.id}
                                        href={link.href}
                                        aria-current={isActive ? 'page' : undefined}
                                        className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                                            isActive
                                                ? 'text-white'
                                                : 'text-[var(--text-secondary)] hover:text-white'
                                        }`}
                                    >
                                        {isActive && (
                                            <motion.span
                                                layoutId="topnav-active-pill"
                                                transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                                                className="absolute inset-0 rounded-full bg-white/12 border border-white/15 -z-10"
                                            />
                                        )}
                                        {link.label}
                                    </a>
                                )
                            })}
                        </div>

                        <span className="h-5 w-px bg-white/10 mx-1.5" aria-hidden="true" />

                        <LanguageSwitcher variant="inline" />
                    </nav>

                    {/* Mobile Floating Header Bar */}
                    <div
                        className={`pointer-events-auto flex md:hidden items-center justify-between w-full max-w-md px-3 py-2 rounded-2xl border backdrop-blur-2xl transition-all duration-300 ${
                            scrolled
                                ? 'bg-[#0b0e22]/90 border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.45)]'
                                : 'bg-[#0b0e22]/70 border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.3)]'
                        }`}
                    >
                        <a
                            href="#home"
                            className="inline-flex items-center gap-2.5 px-1.5 py-1 text-sm font-bold text-white"
                        >
                            <BrandLogo className="w-7 h-7 shrink-0" />
                            <span>{locale === 'en' ? 'Prakasit' : 'ประกาศิต'}</span>
                        </a>

                        <div className="flex items-center gap-2">
                            <LanguageSwitcher variant="inline" />
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen((prev) => !prev)}
                                aria-expanded={mobileMenuOpen}
                                aria-controls="mobile-nav-menu"
                                aria-label={
                                    mobileMenuOpen
                                        ? locale === 'en' ? 'Close navigation menu' : 'ปิดเมนูนำทาง'
                                        : locale === 'en' ? 'Open navigation menu' : 'เปิดเมนูนำทาง'
                                }
                                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
                            >
                                {mobileMenuOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Dropdown Drawer */}
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.nav
                            id="mobile-nav-menu"
                            aria-label="Mobile navigation"
                            initial={{ opacity: 0, y: -10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.98 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className="pointer-events-auto md:hidden mt-2.5 max-w-md mx-auto rounded-2xl bg-[#0d1128]/95 border border-white/15 backdrop-blur-2xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
                        >
                            <div className="flex flex-col gap-1">
                                {links.map((link) => {
                                    const isActive = activeSection === link.id
                                    return (
                                        <a
                                            key={link.id}
                                            href={link.href}
                                            aria-current={isActive ? 'page' : undefined}
                                            onClick={() => setMobileMenuOpen(false)}
                                            className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors ${
                                                isActive
                                                    ? 'bg-[var(--accent-primary)]/20 border border-[var(--accent-primary)]/35 text-white'
                                                    : 'text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.06]'
                                            }`}
                                        >
                                            <span>{link.label}</span>
                                            {isActive && (
                                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-tertiary)]" aria-hidden="true" />
                                            )}
                                        </a>
                                    )
                                })}
                            </div>
                        </motion.nav>
                    )}
                </AnimatePresence>
            </header>
        </>
    )
}
