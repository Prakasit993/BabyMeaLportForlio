'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage } from '@/lib/context/language-context'
import { formatLineUrl, getLocalizedText } from '@/lib/format'
import BrandLogo from '@/components/BrandLogo'
import QrCodeSvg from '@/components/QrCodeSvg'
import {
    ArrowUpIcon,
    ArrowUpRightIcon,
    CloseIcon,
    GitHubIcon,
    LineIcon,
    LinkedInIcon,
    MailIcon,
} from '@/components/Icons'
import type { Profile } from '@/lib/types'

interface FooterProps {
    profile: Profile | null
}

export default function Footer({ profile }: FooterProps) {
    const { locale, t } = useLanguage()
    const currentYear = new Date().getFullYear()
    const [showLineQR, setShowLineQR] = useState(false)

    const displayName = getLocalizedText(
        locale,
        profile?.full_name,
        profile?.full_name_en,
        'Portfolio'
    )
    const displayTagline = getLocalizedText(
        locale,
        profile?.tagline,
        profile?.tagline_en,
        locale === 'en'
            ? 'System Engineer & Automation Architect building reliable business systems.'
            : 'System Engineer และ Automation Architect พัฒนาระบบที่ใช้งานได้จริงและขยายต่อได้'
    )
    const lineUrl = formatLineUrl(profile?.social_links?.line)

    const navLinks = [
        { label: t('nav.home'), href: '#home' },
        { label: t('nav.about'), href: '#introduction' },
        { label: t('nav.experience'), href: '#experience' },
        { label: t('nav.portfolio'), href: '#portfolio' },
        { label: t('nav.tech'), href: '#tech-stack' },
        { label: t('nav.contact'), href: '#contact' },
    ]

    useEffect(() => {
        if (!showLineQR) return
        const originalOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setShowLineQR(false)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.body.style.overflow = originalOverflow
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [showLineQR])

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    return (
        <footer
            className="footer-safe-bottom bg-[#060713] pt-16 pb-10 border-t border-white/[0.08] text-left relative"
        >
            <div className="container">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
                    {/* Brand & Tagline */}
                    <div className="md:col-span-5 flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            <BrandLogo className="w-9 h-9 shrink-0" />
                            <h3 className="text-2xl font-extrabold gradient-text w-fit">
                                {displayName}
                            </h3>
                        </div>
                        <p className="text-[var(--text-secondary)] text-sm leading-relaxed max-w-md">
                            {displayTagline}
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div className="md:col-span-3 flex flex-col gap-3">
                        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-[0.2em]">
                            {t('footer.menu')}
                        </h4>
                        <nav aria-label="Footer navigation" className="flex flex-col gap-2">
                            {navLinks.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className="text-sm text-[var(--text-secondary)] hover:text-white transition-colors w-fit py-0.5"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </nav>
                    </div>

                    {/* Contact & Social */}
                    <div className="md:col-span-4 flex flex-col gap-3">
                        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-[0.2em]">
                            {t('footer.contact')}
                        </h4>

                        {profile?.email && (
                            <a
                                href={`mailto:${profile.email}`}
                                className="text-sm text-[var(--text-secondary)] hover:text-white transition-colors inline-flex items-center gap-2.5 w-fit [overflow-wrap:anywhere]"
                            >
                                <MailIcon className="w-4 h-4 text-[var(--accent-tertiary)] shrink-0" />
                                <span>{profile.email}</span>
                            </a>
                        )}

                        <div className="flex items-center gap-3 mt-2">
                            {profile?.social_links?.github && (
                                <a
                                    href={profile.social_links.github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="GitHub profile"
                                    title="GitHub"
                                    className="group w-11 h-11 flex items-center justify-center rounded-xl backdrop-blur-md ring-1 ring-inset ring-white/10 bg-gradient-to-b from-white/[0.10] to-white/[0.03] border border-white/15 hover:border-white/40 hover:from-white/[0.18] hover:to-white/[0.06] hover:shadow-[0_6px_22px_rgba(226,232,240,0.2)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                                >
                                    <GitHubIcon
                                        branded
                                        className="w-5 h-5 transition-transform duration-200 group-hover:scale-110"
                                    />
                                </a>
                            )}
                            {profile?.social_links?.linkedin && (
                                <a
                                    href={profile.social_links.linkedin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="LinkedIn profile"
                                    title="LinkedIn"
                                    className="group w-11 h-11 flex items-center justify-center rounded-xl backdrop-blur-md ring-1 ring-inset ring-white/10 bg-gradient-to-b from-[#0A66C2]/22 to-[#0A66C2]/[0.06] border border-[#0A66C2]/40 hover:border-[#38BDF8]/70 hover:from-[#0A66C2]/32 hover:to-[#0A66C2]/14 hover:shadow-[0_6px_22px_rgba(10,102,194,0.45)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                                >
                                    <LinkedInIcon
                                        branded
                                        className="w-5 h-5 transition-transform duration-200 group-hover:scale-110"
                                    />
                                </a>
                            )}
                            {lineUrl && (
                                <button
                                    type="button"
                                    onClick={() => setShowLineQR(true)}
                                    aria-label={locale === 'en' ? 'Open LINE QR code' : 'เปิดคิวอาร์โค้ด LINE'}
                                    title="LINE QR Code"
                                    className="group w-11 h-11 flex items-center justify-center rounded-xl backdrop-blur-md ring-1 ring-inset ring-white/10 bg-gradient-to-b from-[#06C755]/22 to-[#06C755]/[0.06] border border-[#06C755]/40 hover:border-[#34D399]/70 hover:from-[#06C755]/32 hover:to-[#06C755]/14 hover:shadow-[0_6px_22px_rgba(6,199,85,0.42)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                                >
                                    <LineIcon
                                        branded
                                        className="w-[23px] h-[23px] transition-transform duration-200 group-hover:scale-110"
                                    />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
                        <p className="text-[var(--text-muted)] text-xs">
                            © {currentYear} {displayName}. {t('footer.rights')}
                        </p>
                        <span className="hidden sm:inline text-white/20" aria-hidden="true">•</span>
                        <p className="text-[var(--text-muted)] text-xs">
                            {t('footer.built_with')}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={scrollToTop}
                        className="min-h-[38px] px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-xs font-semibold text-slate-300 hover:text-white hover:border-white/25 inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                        <ArrowUpIcon className="w-3.5 h-3.5" />
                        <span>{t('footer.back_to_top')}</span>
                    </button>
                </div>
            </div>

            {/* Accessible Bilingual LINE QR Code Modal */}
            <AnimatePresence>
                {showLineQR && lineUrl && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[120] flex items-center justify-center bg-[#050817]/80 backdrop-blur-md p-4"
                        onClick={() => setShowLineQR(false)}
                    >
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="line-qr-modal-title"
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.96, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#0e1229] border border-white/15 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center relative shadow-[0_28px_80px_rgba(0,0,0,0.65)]"
                        >
                            <button
                                type="button"
                                onClick={() => setShowLineQR(false)}
                                aria-label={locale === 'en' ? 'Close QR modal' : 'ปิดหน้าต่างคิวอาร์โค้ด'}
                                className="absolute top-4 right-4 min-h-[40px] min-w-[40px] rounded-xl bg-white/[0.06] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                                <CloseIcon className="w-5 h-5" />
                            </button>

                            <div className="w-12 h-12 rounded-2xl bg-[#06C755]/15 border border-[#06C755]/35 ring-1 ring-inset ring-white/10 flex items-center justify-center mx-auto mb-4 shadow-[0_6px_20px_rgba(6,199,85,0.22)]">
                                <LineIcon branded className="w-7 h-7" />
                            </div>

                            <h3 id="line-qr-modal-title" className="text-xl font-bold text-white mb-1.5">
                                {locale === 'en' ? 'Scan to Chat' : 'สแกนเพื่อคุยผ่าน LINE'}
                            </h3>
                            <p className="text-[var(--text-secondary)] text-sm mb-6">
                                {locale === 'en' ? 'Add me directly on LINE' : 'เพิ่มเพื่อนและติดต่อได้ทันที'}
                            </p>

                            <div className="bg-white p-3 rounded-2xl inline-block mb-6 shadow-xl">
                                <QrCodeSvg
                                    value={lineUrl}
                                    size={192}
                                    fgColor="#064e3b"
                                    className="w-48 h-48"
                                    title={locale === 'en' ? 'LINE QR Code' : 'คิวอาร์โค้ดสำหรับเพิ่มเพื่อน LINE'}
                                />
                            </div>

                            <a
                                href={lineUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[46px] w-full py-3 px-4 bg-[#06C755] hover:bg-[#05b64d] text-white rounded-xl font-bold transition-colors shadow-lg shadow-[#06C755]/25 inline-flex items-center justify-center gap-2"
                            >
                                <span>{locale === 'en' ? 'Open LINE App' : 'เปิดแอป LINE'}</span>
                                <ArrowUpRightIcon className="w-4 h-4" />
                            </a>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </footer>
    )
}
