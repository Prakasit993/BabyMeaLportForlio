'use client'

import { motion } from 'framer-motion'
import type { Profile } from '@/lib/types'
import { useLanguage } from '@/lib/context/language-context'
import { getLocalizedText } from '@/lib/format'
import { ShieldCheckIcon } from '@/components/Icons'

interface PhilosophyProps {
    profile: Profile | null
}

export default function Philosophy({ profile }: PhilosophyProps) {
    const { locale } = useLanguage()

    const defaultPhilosophy =
        locale === 'en'
            ? "I believe in Clean Code and Proactive Maintenance. My work doesn't stop at polished UX/UI, but extends to resilient back-end systems and strong data security to support long-term business growth."
            : 'ผมเชื่อในเรื่อง Clean Code และ Proactive Maintenance งานของผมจึงไม่ได้จบแค่หน้าบ้านที่สวยงาม แต่รวมถึงระบบหลังบ้านที่ยืดหยุ่นและการจัดการความปลอดภัยข้อมูลที่รัดกุม เพื่อรองรับการเติบโตของธุรกิจในระยะยาว'

    const philosophy = getLocalizedText(
        locale,
        profile?.philosophy,
        profile?.philosophy_en,
        defaultPhilosophy
    )

    return (
        <section className="py-20 sm:py-24 bg-[var(--bg-secondary)]" id="philosophy">
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.55 }}
                    className="section-header"
                >
                    <div className="section-label">Philosophy</div>
                    <h2 className="section-title">
                        {locale === 'en' ? 'Core Philosophy' : 'แนวคิดในการพัฒนา'}
                    </h2>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, delay: 0.1 }}
                    className="max-w-3xl mx-auto"
                >
                    <div className="glass-card p-8 sm:p-10 text-center flex flex-col items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 flex items-center justify-center">
                            <ShieldCheckIcon className="w-7 h-7" />
                        </div>
                        <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                            {philosophy}
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
