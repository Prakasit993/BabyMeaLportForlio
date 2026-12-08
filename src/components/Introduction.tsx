'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent } from 'framer-motion'
import type { Profile } from '@/lib/types'
import { useLanguage } from '@/lib/context/language-context'
import { formatLineUrl, getLocalizedText } from '@/lib/format'
import SpotlightCard from '@/components/fx/SpotlightCard'
import {
    BoltIcon,
    BriefcaseIcon,
    CalendarIcon,
    CheckIcon,
    CopyIcon,
    LockIcon,
    MailIcon,
    MessageIcon,
    PhoneIcon,
    TargetIcon,
    TrendUpIcon,
    UnlockIcon,
    UserIcon,
} from '@/components/Icons'

interface IntroductionProps {
    profile: Profile | null
}

type CopyKey = 'phone' | 'email' | 'line' | null

export default function Introduction({ profile }: IntroductionProps) {
    const { locale, t } = useLanguage()

    const age = profile?.social_links?.age || '28'
    const phoneNumber = profile?.social_links?.phone || '+66 99-123-4567'
    const email = profile?.email || 'contact@example.com'
    const lineId = profile?.social_links?.line || '@prakasit'
    const lineUrl = formatLineUrl(lineId)

    const fullName = getLocalizedText(
        locale,
        profile?.full_name,
        profile?.full_name_en,
        locale === 'en' ? 'Prakasit' : 'ประกาศิต'
    )
    const occupation = getLocalizedText(
        locale,
        profile?.headline,
        profile?.headline_en,
        locale === 'en' ? 'System Engineer' : 'วิศวกรระบบ'
    )

    const defaultIntro =
        locale === 'en'
            ? '5 years in banking (SCB) turned IT Operations, Web & Marketing Data specialist. Managing IT infra, 5 production web systems, and a Supabase + Claude AI pipeline reconciling ad spend with real MCS sales.'
            : 'ประสบการณ์ 5 ปีจากสายธนาคาร (SCB) สู่สาย IT Operations, เว็บไซต์ และระบบข้อมูลการตลาด ปัจจุบันดูแลโครงสร้างพื้นฐานไอที เว็บไซต์ 5 ระบบ และวางศูนย์ข้อมูลโฆษณาบน Supabase เชื่อม Claude AI วิเคราะห์และกระทบยอดขายจริง (MCS)'

    const introduction = getLocalizedText(
        locale,
        profile?.introduction,
        profile?.introduction_en,
        defaultIntro
    )

    const [isUnlocked, setIsUnlocked] = useState(false)
    const [copiedKey, setCopiedKey] = useState<CopyKey>(null)
    const [sliderWidth, setSliderWidth] = useState(220)
    const dragX = useMotionValue(0)
    const sliderRef = useRef<HTMLDivElement>(null)
    const copyTimerRef = useRef<number | null>(null)

    useEffect(() => {
        const updateWidth = () => {
            if (sliderRef.current) {
                setSliderWidth(Math.max(sliderRef.current.offsetWidth - 56, 80))
            }
        }
        updateWidth()
        window.addEventListener('resize', updateWidth)
        return () => window.removeEventListener('resize', updateWidth)
    }, [])

    useEffect(() => {
        return () => {
            if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
        }
    }, [])

    useMotionValueEvent(dragX, 'change', (latest) => {
        if (latest >= sliderWidth * 0.85 && !isUnlocked) {
            setIsUnlocked(true)
        }
    })

    useEffect(() => {
        if (isUnlocked) {
            dragX.set(sliderWidth)
        }
    }, [isUnlocked, sliderWidth, dragX])

    const handleDragEnd = () => {
        if (!isUnlocked && dragX.get() < sliderWidth * 0.85) {
            animate(dragX, 0, { type: 'spring', stiffness: 360, damping: 28 })
        }
    }

    const handleCopy = async (key: Exclude<CopyKey, null>, value: string) => {
        try {
            await navigator.clipboard.writeText(value)
            setCopiedKey(key)
            if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
            copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 2000)
        } catch {
            // Clipboard permission unavailable
        }
    }

    const highlights =
        locale === 'en'
            ? [
                  { label: 'Problem Solver', icon: <TargetIcon className="w-4 h-4 text-indigo-300" /> },
                  { label: 'Efficiency First', icon: <BoltIcon className="w-4 h-4 text-cyan-300" /> },
                  { label: 'Result Driven', icon: <TrendUpIcon className="w-4 h-4 text-emerald-300" /> },
              ]
            : [
                  { label: 'นักแก้ปัญหา', icon: <TargetIcon className="w-4 h-4 text-indigo-300" /> },
                  { label: 'เน้นประสิทธิภาพ', icon: <BoltIcon className="w-4 h-4 text-cyan-300" /> },
                  { label: 'มุ่งเน้นผลลัพธ์', icon: <TrendUpIcon className="w-4 h-4 text-emerald-300" /> },
              ]

    return (
        <section
            className="py-16 sm:py-24 bg-[var(--bg-secondary)]/85 border-b border-white/[0.06] relative overflow-hidden"
            id="introduction"
        >
            <div aria-hidden="true" className="fx-section-beam absolute top-0 left-0 right-0" />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-indigo-500/[0.06] to-transparent skew-x-12 translate-x-1/2"
            />

            <div className="container relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                    {/* Left Column: Section Heading */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.55 }}
                        className="lg:col-span-4 text-center lg:text-left lg:sticky lg:top-28"
                    >
                        <div className="section-label">{t('about.label')}</div>
                        <h2 className="section-title mb-4">{t('about.title')}</h2>
                        <div className="w-16 h-1 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-tertiary)] rounded-full mx-auto lg:mx-0 mb-5" />
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed max-w-sm mx-auto lg:mx-0">
                            {locale === 'en'
                                ? 'Turning business goals into maintainable, automated systems.'
                                : 'เปลี่ยนโจทย์ธุรกิจให้เป็นระบบที่ใช้งานจริงและดูแลต่อได้'}
                        </p>
                    </motion.div>

                    {/* Right Column: Bio + Personal Info */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.55, delay: 0.1 }}
                        className="lg:col-span-8 flex flex-col gap-6"
                    >
                        {/* Bio Card */}
                        <SpotlightCard
                            className="glass-card p-6 sm:p-8 relative"
                            spotlightColor="rgba(99, 102, 241, 0.14)"
                            borderGlowColor="rgba(129, 140, 248, 0.48)"
                        >
                            <div
                                aria-hidden="true"
                                className="absolute -top-6 -left-6 w-24 h-24 bg-indigo-500/15 rounded-full blur-2xl"
                            />
                            <p className="relative text-base sm:text-lg leading-[1.85] text-[var(--text-secondary)] whitespace-pre-line">
                                {introduction}
                            </p>

                            <div className="relative mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap gap-2.5">
                                {highlights.map((item) => (
                                    <div
                                        key={item.label}
                                        className="inline-flex items-center gap-2 px-3.5 py-2 bg-white/[0.045] border border-white/10 rounded-xl text-xs sm:text-sm font-medium text-slate-200 hover:border-indigo-400/35 hover:bg-indigo-500/10 transition-colors"
                                    >
                                        {item.icon}
                                        <span>{item.label}</span>
                                    </div>
                                ))}
                            </div>
                        </SpotlightCard>

                        {/* Interactive Personal Information Card */}
                        <SpotlightCard
                            className="glass-card p-6 sm:p-8 relative"
                            spotlightColor={isUnlocked ? 'rgba(16, 185, 129, 0.15)' : 'rgba(139, 92, 246, 0.14)'}
                            borderGlowColor={isUnlocked ? 'rgba(52, 211, 153, 0.5)' : 'rgba(167, 139, 250, 0.45)'}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300">
                                        <UserIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base sm:text-lg font-bold text-white">
                                            {locale === 'en' ? 'Contact Details' : 'ข้อมูลติดต่อ'}
                                        </h3>
                                        <p className="text-xs text-[var(--text-muted)]">
                                            {isUnlocked
                                                ? locale === 'en'
                                                    ? 'Click to open or copy'
                                                    : 'คลิกเพื่อติดต่อหรือคัดลอกได้ทันที'
                                                : locale === 'en'
                                                  ? 'Unlock to view & copy contact info'
                                                  : 'ปลดล็อกเพื่อดูและคัดลอกข้อมูล'}
                                        </p>
                                    </div>
                                </div>

                                <span
                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                                        isUnlocked
                                            ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300'
                                            : 'bg-indigo-500/10 border-indigo-400/25 text-indigo-300'
                                    }`}
                                >
                                    {isUnlocked ? (
                                        <UnlockIcon className="w-3.5 h-3.5" />
                                    ) : (
                                        <LockIcon className="w-3.5 h-3.5" />
                                    )}
                                    <span>
                                        {isUnlocked
                                            ? locale === 'en' ? 'Unlocked' : 'ปลดล็อกแล้ว'
                                            : locale === 'en' ? 'Protected' : 'ซ่อนข้อมูล'}
                                    </span>
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                {/* Public: Full Name */}
                                <div className="p-4 rounded-2xl bg-white/[0.035] border border-white/[0.08] flex flex-col gap-1.5">
                                    <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-2">
                                        <UserIcon className="w-4 h-4 text-indigo-300 shrink-0" />
                                        <span>{locale === 'en' ? 'Full Name' : 'ชื่อ-นามสกุล'}</span>
                                    </span>
                                    <span className="text-sm sm:text-base font-semibold text-white break-words">
                                        {fullName}
                                    </span>
                                </div>

                                {/* Public: Role */}
                                <div className="p-4 rounded-2xl bg-white/[0.035] border border-white/[0.08] flex flex-col gap-1.5">
                                    <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-2">
                                        <BriefcaseIcon className="w-4 h-4 text-violet-300 shrink-0" />
                                        <span>{locale === 'en' ? 'Role' : 'ตำแหน่ง'}</span>
                                    </span>
                                    <span className="text-sm sm:text-base font-semibold text-white break-words">
                                        {occupation}
                                    </span>
                                </div>

                                {/* Secured: Age */}
                                <div className="p-4 rounded-2xl bg-white/[0.035] border border-white/[0.08] flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-2">
                                            <CalendarIcon className="w-4 h-4 text-cyan-300 shrink-0" />
                                            <span>{locale === 'en' ? 'Age' : 'อายุ'}</span>
                                        </span>
                                        {!isUnlocked && (
                                            <LockIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                                        )}
                                    </div>
                                    <span
                                        className={`text-sm sm:text-base font-semibold text-white transition-all duration-300 ${
                                            isUnlocked ? 'blur-0' : 'blur-[6px] select-none opacity-70'
                                        }`}
                                        aria-hidden={!isUnlocked}
                                    >
                                        {isUnlocked
                                            ? `${age} ${locale === 'en' ? 'Years' : 'ปี'}`
                                            : '•• ••'}
                                    </span>
                                </div>

                                {/* Secured: Phone */}
                                <div className="p-4 rounded-2xl bg-white/[0.035] border border-white/[0.08] flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-2">
                                            <PhoneIcon className="w-4 h-4 text-emerald-300 shrink-0" />
                                            <span>{locale === 'en' ? 'Phone' : 'เบอร์ติดต่อ'}</span>
                                        </span>
                                        {isUnlocked ? (
                                            <button
                                                type="button"
                                                onClick={() => handleCopy('phone', phoneNumber)}
                                                aria-label={locale === 'en' ? 'Copy phone number' : 'คัดลอกเบอร์โทรศัพท์'}
                                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-white/15 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                                            >
                                                {copiedKey === 'phone' ? (
                                                    <>
                                                        <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        <span className="text-emerald-300">{locale === 'en' ? 'Copied' : 'คัดลอกแล้ว'}</span>
                                                    </>
                                                ) : (
                                                    <CopyIcon className="w-3.5 h-3.5" />
                                                )}
                                            </button>
                                        ) : (
                                            <LockIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                                        )}
                                    </div>
                                    <span
                                        className={`text-sm sm:text-base font-semibold text-white transition-all duration-300 ${
                                            isUnlocked ? 'blur-0' : 'blur-[6px] select-none opacity-70'
                                        }`}
                                        aria-hidden={!isUnlocked}
                                    >
                                        {isUnlocked ? (
                                            <a href={`tel:${phoneNumber}`} className="hover:text-[var(--accent-tertiary)] transition-colors">
                                                {phoneNumber}
                                            </a>
                                        ) : (
                                            '+66 ••-•••-••••'
                                        )}
                                    </span>
                                </div>

                                {/* Secured: Email */}
                                <div className="p-4 rounded-2xl bg-white/[0.035] border border-white/[0.08] flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-2">
                                            <MailIcon className="w-4 h-4 text-sky-300 shrink-0" />
                                            <span>{locale === 'en' ? 'Email' : 'อีเมล'}</span>
                                        </span>
                                        {isUnlocked ? (
                                            <button
                                                type="button"
                                                onClick={() => handleCopy('email', email)}
                                                aria-label={locale === 'en' ? 'Copy email address' : 'คัดลอกอีเมล'}
                                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-white/15 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                                            >
                                                {copiedKey === 'email' ? (
                                                    <>
                                                        <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        <span className="text-emerald-300">{locale === 'en' ? 'Copied' : 'คัดลอกแล้ว'}</span>
                                                    </>
                                                ) : (
                                                    <CopyIcon className="w-3.5 h-3.5" />
                                                )}
                                            </button>
                                        ) : (
                                            <LockIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                                        )}
                                    </div>
                                    <span
                                        className={`text-sm sm:text-base font-semibold text-white transition-all duration-300 [overflow-wrap:anywhere] ${
                                            isUnlocked ? 'blur-0' : 'blur-[6px] select-none opacity-70'
                                        }`}
                                        aria-hidden={!isUnlocked}
                                    >
                                        {isUnlocked ? (
                                            <a href={`mailto:${email}`} className="hover:text-[var(--accent-tertiary)] transition-colors">
                                                {email}
                                            </a>
                                        ) : (
                                            '••••••@••••.com'
                                        )}
                                    </span>
                                </div>

                                {/* Secured: LINE ID */}
                                <div className="p-4 rounded-2xl bg-white/[0.035] border border-white/[0.08] flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-2">
                                            <MessageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                                            <span>LINE ID</span>
                                        </span>
                                        {isUnlocked ? (
                                            <button
                                                type="button"
                                                onClick={() => handleCopy('line', lineId)}
                                                aria-label={locale === 'en' ? 'Copy LINE ID' : 'คัดลอก LINE ID'}
                                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-white/15 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                                            >
                                                {copiedKey === 'line' ? (
                                                    <>
                                                        <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        <span className="text-emerald-300">{locale === 'en' ? 'Copied' : 'คัดลอกแล้ว'}</span>
                                                    </>
                                                ) : (
                                                    <CopyIcon className="w-3.5 h-3.5" />
                                                )}
                                            </button>
                                        ) : (
                                            <LockIcon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                                        )}
                                    </div>
                                    <span
                                        className={`text-sm sm:text-base font-semibold text-white transition-all duration-300 [overflow-wrap:anywhere] ${
                                            isUnlocked ? 'blur-0' : 'blur-[6px] select-none opacity-70'
                                        }`}
                                        aria-hidden={!isUnlocked}
                                    >
                                        {isUnlocked ? (
                                            <a
                                                href={lineUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="hover:text-emerald-300 transition-colors"
                                            >
                                                {lineId}
                                            </a>
                                        ) : (
                                            '@••••••••'
                                        )}
                                    </span>
                                </div>
                            </div>

                            {/* Screen-reader live region for copy / unlock feedback */}
                            <div className="sr-only" aria-live="polite">
                                {copiedKey
                                    ? locale === 'en' ? 'Copied to clipboard' : 'คัดลอกข้อมูลแล้ว'
                                    : isUnlocked
                                      ? locale === 'en' ? 'Contact details unlocked' : 'ปลดล็อกข้อมูลติดต่อแล้ว'
                                      : ''}
                            </div>

                            {/* Unlock Control: Drag Slider + Single-Click/Keyboard Alternative */}
                            {!isUnlocked ? (
                                <div className="mt-6 flex flex-col items-center gap-3">
                                    <div
                                        ref={sliderRef}
                                        className="relative w-full h-14 rounded-full bg-white/[0.045] border border-white/12 p-1 flex items-center justify-start overflow-hidden select-none"
                                    >
                                        <motion.div
                                            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-indigo-500/25 to-violet-500/25 pointer-events-none"
                                            style={{ width: dragX }}
                                        />

                                        <motion.div
                                            drag="x"
                                            dragConstraints={{ left: 0, right: sliderWidth }}
                                            dragElastic={0.04}
                                            dragMomentum={false}
                                            onDragEnd={handleDragEnd}
                                            style={{ x: dragX }}
                                            aria-hidden="true"
                                            className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center cursor-grab active:cursor-grabbing shadow-lg relative z-10 hover:brightness-110 transition-all"
                                        >
                                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                            </svg>
                                        </motion.div>

                                        <div
                                            className={`absolute inset-0 flex items-center justify-center pointer-events-none text-xs text-[var(--text-secondary)] font-semibold pl-8 ${
                                                locale === 'en' ? 'tracking-wider uppercase' : 'tracking-normal'
                                            }`}
                                        >
                                            {locale === 'en' ? 'Slide to reveal' : 'เลื่อนเพื่อแสดงข้อมูล'}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setIsUnlocked(true)}
                                        className="min-h-[36px] px-4 py-1.5 rounded-full text-xs font-medium text-[var(--text-muted)] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                                    >
                                        {locale === 'en' ? 'Or click to unlock' : 'หรือคลิกเพื่อปลดล็อก'}
                                    </button>
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-6 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-center gap-2 text-emerald-300 text-xs sm:text-sm font-semibold"
                                >
                                    <UnlockIcon className="w-4 h-4 shrink-0" />
                                    <span>
                                        {locale === 'en' ? 'Contact details unlocked' : 'แสดงข้อมูลติดต่อแล้ว'}
                                    </span>
                                </motion.div>
                            )}
                        </SpotlightCard>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
