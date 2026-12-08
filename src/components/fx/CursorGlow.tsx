'use client'

import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

export default function CursorGlow() {
    const prefersReducedMotion = useReducedMotion()
    const [enabled, setEnabled] = useState(false)
    const [visible, setVisible] = useState(false)

    const rawX = useMotionValue(-300)
    const rawY = useMotionValue(-300)

    const x = useSpring(rawX, { stiffness: 140, damping: 24, mass: 0.4 })
    const y = useSpring(rawY, { stiffness: 140, damping: 24, mass: 0.4 })

    useEffect(() => {
        if (prefersReducedMotion) return
        const finePointer = window.matchMedia('(pointer: fine)')
        if (!finePointer.matches) return

        setEnabled(true)

        const handleMove = (event: MouseEvent) => {
            rawX.set(event.clientX - 210)
            rawY.set(event.clientY - 210)
            setVisible(true)
        }

        const handleLeave = () => setVisible(false)

        window.addEventListener('mousemove', handleMove, { passive: true })
        document.addEventListener('mouseleave', handleLeave)

        return () => {
            window.removeEventListener('mousemove', handleMove)
            document.removeEventListener('mouseleave', handleLeave)
        }
    }, [prefersReducedMotion, rawX, rawY])

    if (!enabled || prefersReducedMotion) return null

    return (
        <motion.div
            aria-hidden="true"
            style={{ x, y }}
            animate={{ opacity: visible ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            className="fixed top-0 left-0 w-[420px] h-[420px] rounded-full pointer-events-none z-0 print:hidden"
        >
            <div className="w-full h-full rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.14)_0%,rgba(34,211,238,0.06)_38%,transparent_70%)] blur-2xl" />
        </motion.div>
    )
}
