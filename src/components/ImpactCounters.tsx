'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useLanguage } from '@/lib/context/language-context'
import SpotlightCard from '@/components/fx/SpotlightCard'
import { BoltIcon, ShieldCheckIcon, TrendUpIcon } from '@/components/Icons'

interface CounterItem {
    id: string
    value: number
    suffix?: string
    label: string
    accentGlow: string
    icon: React.ReactNode
}

function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
    const prefersReducedMotion = useReducedMotion()
    const [count, setCount] = useState(prefersReducedMotion ? value : 0)
    const ref = useRef<HTMLSpanElement>(null)
    const inView = useInView(ref, { once: true, margin: '-10% 0px -10% 0px' })

    useEffect(() => {
        if (prefersReducedMotion) {
            setCount(value)
            return
        }
        if (!inView) return

        const duration = 1100
        const start = performance.now()
        let rafId = 0

        const tick = (now: number) => {
            const elapsed = Math.min((now - start) / duration, 1)
            const eased = 1 - Math.pow(1 - elapsed, 3)
            setCount(Math.round(value * eased))
            if (elapsed < 1) {
                rafId = window.requestAnimationFrame(tick)
            }
        }

        rafId = window.requestAnimationFrame(tick)
        return () => window.cancelAnimationFrame(rafId)
    }, [inView, prefersReducedMotion, value])

    return (
        <span ref={ref} className="tabular-nums">
            {count}
            {suffix}
        </span>
    )
}

export default function ImpactCounters() {
    const { locale } = useLanguage()

    const counters: CounterItem[] =
        locale === 'en'
            ? [
                  {
                      id: 'cost',
                      value: 30,
                      suffix: '%',
                      label: 'Cost reduction via automation',
                      accentGlow: 'group-hover/metric:shadow-[0_0_24px_rgba(129,140,248,0.3)]',
                      icon: <TrendUpIcon className="w-5 h-5 text-indigo-300" />,
                  },
                  {
                      id: 'uptime',
                      value: 99,
                      suffix: '.9%',
                      label: 'Target system uptime',
                      accentGlow: 'group-hover/metric:shadow-[0_0_24px_rgba(52,211,153,0.3)]',
                      icon: <ShieldCheckIcon className="w-5 h-5 text-emerald-300" />,
                  },
                  {
                      id: 'response',
                      value: 70,
                      suffix: '%',
                      label: 'Faster incident response',
                      accentGlow: 'group-hover/metric:shadow-[0_0_24px_rgba(34,211,238,0.3)]',
                      icon: <BoltIcon className="w-5 h-5 text-cyan-300" />,
                  },
              ]
            : [
                  {
                      id: 'cost',
                      value: 30,
                      suffix: '%',
                      label: 'ลดต้นทุนด้วยระบบอัตโนมัติ',
                      accentGlow: 'group-hover/metric:shadow-[0_0_24px_rgba(129,140,248,0.3)]',
                      icon: <TrendUpIcon className="w-5 h-5 text-indigo-300" />,
                  },
                  {
                      id: 'uptime',
                      value: 99,
                      suffix: '.9%',
                      label: 'เสถียรภาพระบบ (Uptime)',
                      accentGlow: 'group-hover/metric:shadow-[0_0_24px_rgba(52,211,153,0.3)]',
                      icon: <ShieldCheckIcon className="w-5 h-5 text-emerald-300" />,
                  },
                  {
                      id: 'response',
                      value: 70,
                      suffix: '%',
                      label: 'แก้ปัญหาเหตุฉุกเฉินเร็วขึ้น',
                      accentGlow: 'group-hover/metric:shadow-[0_0_24px_rgba(34,211,238,0.3)]',
                      icon: <BoltIcon className="w-5 h-5 text-cyan-300" />,
                  },
              ]

    return (
        <section
            id="impact"
            className="py-8 sm:py-12 relative"
            aria-label={locale === 'en' ? 'Key impact metrics' : 'ผลลัพธ์สำคัญที่วัดผลได้'}
        >
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5 }}
                >
                    <SpotlightCard
                        className="glass-card p-6 sm:p-8 relative"
                        spotlightColor="rgba(99, 102, 241, 0.14)"
                        borderGlowColor="rgba(34, 211, 238, 0.45)"
                    >
                        {/* Live Signal Beam Sweeping Across Top Rim */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] overflow-hidden"
                        >
                            <div className="h-full w-1/4 bg-gradient-to-r from-transparent via-cyan-300 to-transparent fx-signal-beam" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
                            {counters.map((counter) => (
                                <div
                                    key={counter.id}
                                    className="group/metric flex flex-col items-center text-center py-5 sm:py-2 sm:px-6 first:pt-1 last:pb-1 sm:first:pt-2 sm:last:pb-2 transition-transform duration-300 hover:-translate-y-0.5"
                                >
                                    <div
                                        className={`w-11 h-11 rounded-xl bg-white/[0.06] border border-white/12 flex items-center justify-center mb-3 transition-all duration-300 group-hover/metric:scale-110 group-hover/metric:border-white/25 ${counter.accentGlow}`}
                                    >
                                        {counter.icon}
                                    </div>
                                    <div className="text-3xl sm:text-4xl font-extrabold gradient-text mb-1.5 tracking-tight">
                                        <CountUp value={counter.value} suffix={counter.suffix} />
                                    </div>
                                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-[220px] leading-relaxed">
                                        {counter.label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </SpotlightCard>
                </motion.div>
            </div>
        </section>
    )
}
