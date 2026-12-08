'use client'

import { useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

interface MagneticProps {
    children: ReactNode
    strength?: number
    className?: string
}

export default function Magnetic({
    children,
    strength = 0.24,
    className = 'inline-flex',
}: MagneticProps) {
    const prefersReducedMotion = useReducedMotion()
    const ref = useRef<HTMLDivElement>(null)

    const rawX = useMotionValue(0)
    const rawY = useMotionValue(0)

    const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.35 })
    const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.35 })

    const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
        if (prefersReducedMotion || !ref.current) return
        if (!window.matchMedia('(pointer: fine)').matches) return

        const rect = ref.current.getBoundingClientRect()
        const offsetX = event.clientX - (rect.left + rect.width / 2)
        const offsetY = event.clientY - (rect.top + rect.height / 2)
        rawX.set(offsetX * strength)
        rawY.set(offsetY * strength)
    }

    const handleMouseLeave = () => {
        rawX.set(0)
        rawY.set(0)
    }

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={prefersReducedMotion ? undefined : { x, y }}
            className={className}
        >
            {children}
        </motion.div>
    )
}
