'use client'

import { motion } from 'framer-motion'
import type { Profile } from '@/lib/types'
import { useLanguage } from '@/lib/context/language-context'

interface PhilosophyProps {
    profile: Profile | null
}

export default function Philosophy({ profile }: PhilosophyProps) {
    const { locale } = useLanguage()

    const defaultPhilosophy = locale === 'en'
        ? "I believe in Clean Code and Proactive Maintenance. My work doesn't stop at beautiful UX/UI, but extends to robust back-end systems and tight data security to support future business growth."
        : "ผมเชื่อในเรื่อง Clean Code และ Proactive Maintenance งานของผมจึงไม่ได้จบแค่ที่หน้าบ้านที่สวยงาม UX/UI แต่ต้องรวมถึงระบบหลังบ้าน Admin ที่ยืดหยุ่นและการจัดการความปลอดภัยข้อมูลที่รัดกุม เพื่อรองรับการเติบโตของธุรกิจในอนาคต"

    const philosophy = locale === 'en'
        ? (profile?.philosophy_en || profile?.philosophy || defaultPhilosophy)
        : (profile?.philosophy || profile?.philosophy_en || defaultPhilosophy)

    return (
        <section className="py-24 bg-[var(--bg-secondary)]" id="philosophy">
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="section-header"
                >
                    <div className="section-label">Philosophy</div>
                    <h2 className="section-title">{locale === 'en' ? 'Core Philosophy' : 'แนวคิดในการพัฒนา'}</h2>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="max-w-4xl mx-auto"
                >
                    <div className="glass-card p-8 md:p-12 bg-gradient-to-br from-[rgba(99,102,241,0.05)] to-[rgba(139,92,246,0.05)] relative overflow-hidden group flex items-center justify-center">
                        <div className="flex flex-col items-center justify-center text-center gap-5 md:gap-6 w-full">
                            <div className="w-16 h-16 shrink-0 flex items-center justify-center glass-card rounded-2xl text-3xl group-hover:-translate-y-1.5 transition-all duration-300">
                                💡
                            </div>
                            <p className="text-base md:text-lg leading-relaxed text-[var(--text-secondary)] max-w-3xl">
                                {philosophy}
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
