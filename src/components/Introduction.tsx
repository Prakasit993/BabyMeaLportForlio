'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, useMotionValue, useMotionValueEvent } from 'framer-motion'
import type { Profile } from '@/lib/types'
import { useLanguage } from '@/lib/context/language-context'

interface IntroductionProps {
    profile: Profile | null
}

export default function Introduction({ profile }: IntroductionProps) {
    const { locale, t } = useLanguage()

    // Personal Details config constants
    const age = 28
    const phoneNumber = '+66 99-123-4567'

    const [isUnlocked, setIsUnlocked] = useState(false)
    const [sliderWidth, setSliderWidth] = useState(200)
    const dragX = useMotionValue(0)
    const sliderRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const updateWidth = () => {
            if (sliderRef.current) {
                // Width of track minus width of handle (48px) and double padding/border (8px)
                setSliderWidth(sliderRef.current.offsetWidth - 56)
            }
        }
        updateWidth()
        window.addEventListener('resize', updateWidth)
        return () => window.removeEventListener('resize', updateWidth)
    }, [])

    useMotionValueEvent(dragX, "change", (latest) => {
        if (latest >= sliderWidth * 0.95 && !isUnlocked) {
            setIsUnlocked(true)
        }
    })

    useEffect(() => {
        if (isUnlocked) {
            dragX.set(sliderWidth)
        }
    }, [isUnlocked, sliderWidth, dragX])

    const email = profile?.email || 'prakasit@example.com'
    const lineId = profile?.social_links?.line || '@prakasit'
    const fullName = locale === 'en' 
        ? (profile?.full_name_en || profile?.full_name || 'Prakasit') 
        : (profile?.full_name || profile?.full_name_en || 'ประกาศิต')
    const occupation = locale === 'en' 
        ? (profile?.headline_en || profile?.headline || 'System Engineer') 
        : (profile?.headline || profile?.headline_en || 'วิศวกรระบบ')

    const defaultIntro = locale === 'en'
        ? `Hi, I am a Full-stack Developer with a business background.
I didn't start from a computer screen, but from looking for solutions to solve real problems in my own business.
This has turned into an expertise in creating systems that 'make money' and 'save time' using
Next.js, AI, and Automation.`
        : `สวัสดีครับ ผมเป็น Full-stack Developer ที่มีพื้นฐานจากการเป็นเจ้าของธุรกิจ 
ผมไม่ได้เริ่มต้นจากหน้าจอคอมพิวเตอร์ แต่เริ่มจากการมองหาโซลูชันเพื่อแก้ปัญหาจริงในธุรกิจส่วนตัว 
จนกลายเป็นความเชี่ยวชาญในการสร้างระบบที่ 'ทำเงิน' และ 'ประหยัดเวลา' ด้วยเทคโนโลยี 
Next.js, AI และ Automation`

    const introduction = locale === 'en'
        ? (profile?.introduction_en || profile?.introduction || defaultIntro)
        : (profile?.introduction || profile?.introduction_en || defaultIntro)

    return (
        <section className="py-20 sm:py-24 md:py-28 bg-[var(--bg-secondary)] relative overflow-hidden" id="introduction">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-[var(--accent-primary)]/5 to-transparent skew-x-12 translate-x-1/2"></div>

            <div className="container relative z-10">
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="lg:w-1/3 text-center lg:text-left"
                    >
                        <div className="section-label">
                            {t('about.label')}
                        </div>
                        <h2 className="section-title text-left lg:text-left !mb-6">{t('about.title')}</h2>
                        <div className="w-20 h-1 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] rounded-full mx-auto lg:ml-0 opacity-50"></div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                        className="lg:w-2/3 flex flex-col gap-5"
                    >
                        {/* Bio Card */}
                        <div className="glass-card bio-card-padding relative group">
                            <div className="absolute -top-4 -left-4 w-12 h-12 bg-[var(--accent-primary)]/20 rounded-xl blur-xl group-hover:bg-[var(--accent-primary)]/40 transition-colors"></div>

                            <p className="text-base sm:text-lg md:text-xl leading-relaxed sm:leading-loose md:leading-loose text-[var(--text-secondary)] font-normal text-balance">
                                {introduction}
                            </p>

                            <div className="mt-6 md:mt-8 flex flex-wrap gap-3 sm:gap-4">
                                <div className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs sm:text-sm text-[var(--accent-tertiary)] hover:bg-white/10 transition-colors">
                                    <span>🎯</span> {locale === 'en' ? 'Problem Solver' : 'นักแก้ปัญหา'}
                                </div>
                                <div className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs sm:text-sm text-[var(--accent-tertiary)] hover:bg-white/10 transition-colors">
                                    <span>⚡</span> {locale === 'en' ? 'Efficiency First' : 'เน้นประสิทธิภาพ'}
                                </div>
                                <div className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs sm:text-sm text-[var(--accent-tertiary)] hover:bg-white/10 transition-colors">
                                    <span>📈</span> {locale === 'en' ? 'Result Driven' : 'มุ่งเน้นผลลัพธ์'}
                                </div>
                            </div>
                        </div>

                        {/* Interactive Personal Details Card */}
                        <div className="glass-card p-5 sm:p-6 md:p-8 relative overflow-hidden group">
                            <div className="absolute -top-4 -right-4 w-12 h-12 bg-[var(--accent-secondary)]/15 rounded-xl blur-xl group-hover:bg-[var(--accent-secondary)]/35 transition-colors"></div>
                            
                            <h3 className="text-base sm:text-lg md:text-xl font-extrabold mb-5 sm:mb-6 flex items-center justify-center gap-2">
                                <span>📋</span>
                                <span className="gradient-text-flow">{locale === 'en' ? 'Personal Information' : 'ข้อมูลส่วนตัว'}</span>
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-5">
                                {/* Public: Name */}
                                <div className="flex flex-col items-center justify-center text-center gap-1.5 p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-primary)]/30 transition-all duration-300">
                                    <span className="text-[10px] sm:text-xs text-[var(--text-muted)] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5">
                                        <span>👤</span> {locale === 'en' ? 'Full Name' : 'ชื่อ-นามสกุล'}
                                    </span>
                                    <span className="text-xs sm:text-sm md:text-base font-bold gradient-text-flow break-words">
                                        {fullName}
                                    </span>
                                </div>

                                {/* Public: Role */}
                                <div className="flex flex-col items-center justify-center text-center gap-1.5 p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-primary)]/30 transition-all duration-300">
                                    <span className="text-[10px] sm:text-xs text-[var(--text-muted)] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5">
                                        <span>💼</span> {locale === 'en' ? 'Occupation' : 'ตำแหน่ง'}
                                    </span>
                                    <span className="text-xs sm:text-sm md:text-base font-bold gradient-text-flow break-words">
                                        {occupation}
                                    </span>
                                </div>

                                {/* Secured: Age */}
                                <div className="flex flex-col items-center justify-center text-center gap-1.5 p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-primary)]/30 transition-all duration-300 relative overflow-hidden">
                                    <span className="text-[10px] sm:text-xs text-[var(--text-muted)] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5">
                                        <span>📅</span> {locale === 'en' ? 'Age' : 'อายุ'}
                                    </span>
                                    <div className="flex items-center justify-center gap-2 max-w-full">
                                        <span className={`text-xs sm:text-sm md:text-base font-bold transition-all duration-500 ${isUnlocked ? 'gradient-text-flow filter-none' : 'text-[var(--text-primary)] blur-md select-none'}`}>
                                            {age} {locale === 'en' ? 'Years' : 'ปี'}
                                        </span>
                                        {!isUnlocked && (
                                            <span className="text-[9px] sm:text-[10px] text-[var(--accent-primary)] font-bold tracking-wider uppercase flex items-center gap-0.5 bg-[var(--accent-primary)]/10 px-2.5 py-1 rounded-full select-none">
                                                🔒 {locale === 'en' ? 'Hidden' : 'ซ่อน'}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Secured: Phone */}
                                <div className="flex flex-col items-center justify-center text-center gap-1.5 p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-primary)]/30 transition-all duration-300 relative overflow-hidden">
                                    <span className="text-[10px] sm:text-xs text-[var(--text-muted)] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5">
                                        <span>📞</span> {locale === 'en' ? 'Phone' : 'เบอร์ติดต่อ'}
                                    </span>
                                    <div className="flex items-center justify-center gap-2 max-w-full">
                                        <span className={`text-xs sm:text-sm md:text-base font-bold transition-all duration-500 break-all sm:break-normal ${isUnlocked ? 'gradient-text-flow filter-none' : 'text-[var(--text-primary)] blur-md select-none'}`}>
                                            {isUnlocked ? (
                                                <a href={`tel:${phoneNumber}`} className="hover:underline">{phoneNumber}</a>
                                            ) : phoneNumber}
                                        </span>
                                        {!isUnlocked && (
                                            <span className="text-[9px] sm:text-[10px] text-[var(--accent-primary)] font-bold tracking-wider uppercase flex items-center gap-0.5 bg-[var(--accent-primary)]/10 px-2.5 py-1 rounded-full select-none">
                                                🔒 {locale === 'en' ? 'Hidden' : 'ซ่อน'}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Secured: Email */}
                                <div className="flex flex-col items-center justify-center text-center gap-1.5 p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-primary)]/30 transition-all duration-300 relative overflow-hidden">
                                    <span className="text-[10px] sm:text-xs text-[var(--text-muted)] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5">
                                        <span>✉️</span> {locale === 'en' ? 'Email' : 'อีเมล'}
                                    </span>
                                    <div className="flex items-center justify-center gap-2 max-w-full">
                                        <span className={`text-xs sm:text-sm md:text-base font-bold transition-all duration-500 break-all ${isUnlocked ? 'gradient-text-flow filter-none' : 'text-[var(--text-primary)] blur-md select-none'}`}>
                                            {isUnlocked ? (
                                                <a href={`mailto:${email}`} className="hover:underline">{email}</a>
                                            ) : email}
                                        </span>
                                        {!isUnlocked && (
                                            <span className="text-[9px] sm:text-[10px] text-[var(--accent-primary)] font-bold tracking-wider uppercase flex items-center gap-0.5 bg-[var(--accent-primary)]/10 px-2.5 py-1 rounded-full select-none">
                                                🔒 {locale === 'en' ? 'Hidden' : 'ซ่อน'}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Secured: Line ID */}
                                <div className="flex flex-col items-center justify-center text-center gap-1.5 p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-primary)]/30 transition-all duration-300 relative overflow-hidden">
                                    <span className="text-[10px] sm:text-xs text-[var(--text-muted)] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5">
                                        <span>💬</span> Line ID
                                    </span>
                                    <div className="flex items-center justify-center gap-2 max-w-full">
                                        <span className={`text-xs sm:text-sm md:text-base font-bold transition-all duration-500 break-all ${isUnlocked ? 'gradient-text-flow filter-none' : 'text-[var(--text-primary)] blur-md select-none'}`}>
                                            {isUnlocked ? (
                                                <a 
                                                    href={lineId.startsWith('http') ? lineId : `https://line.me/ti/p/~${lineId.replace('@', '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="hover:underline"
                                                >
                                                    {lineId}
                                                </a>
                                            ) : lineId}
                                        </span>
                                        {!isUnlocked && (
                                            <span className="text-[9px] sm:text-[10px] text-[var(--accent-primary)] font-bold tracking-wider uppercase flex items-center gap-0.5 bg-[var(--accent-primary)]/10 px-2.5 py-1 rounded-full select-none">
                                                🔒 {locale === 'en' ? 'Hidden' : 'ซ่อน'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Unlock Slider Widget */}
                            {!isUnlocked ? (
                                <div className="mt-8 flex flex-col items-center gap-3">
                                    <span className="text-xs text-[var(--text-muted)] font-medium tracking-wide">
                                        {locale === 'en' ? 'Prove you are human to view contact details' : 'ยืนยันตัวตนเพื่อแสดงข้อมูลการติดต่อ'}
                                    </span>
                                    <div 
                                        ref={sliderRef}
                                        className="relative w-full h-14 rounded-full bg-white/5 border border-white/10 p-1 flex items-center justify-start overflow-hidden select-none"
                                    >
                                        {/* Sliding background track */}
                                        <motion.div 
                                            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[var(--accent-primary)]/20 to-[var(--accent-secondary)]/20"
                                            style={{ width: dragX }}
                                        />
                                        
                                        {/* Slide Button */}
                                        <motion.div
                                            drag="x"
                                            dragConstraints={{ left: 0, right: sliderWidth }}
                                            dragElastic={0.05}
                                            dragMomentum={false}
                                            style={{ x: dragX }}
                                            className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center cursor-grab active:cursor-grabbing shadow-lg relative z-10 hover:brightness-110 active:brightness-95 transition-all duration-150"
                                        >
                                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                            </svg>
                                        </motion.div>
                                        
                                        {/* Hidden Track Text */}
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs text-[var(--text-muted)] font-medium tracking-widest uppercase">
                                            {locale === 'en' ? 'Slide to reveal contact' : 'เลื่อนเพื่อแสดงข้อมูล'}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="mt-8 p-3 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center gap-2 text-green-400 text-sm font-semibold shadow-inner shadow-green-500/5"
                                >
                                    <span>🔓</span> {locale === 'en' ? 'Contact details unlocked successfully' : 'ปลดล็อกข้อมูลติดต่อเรียบร้อยแล้ว'}
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
