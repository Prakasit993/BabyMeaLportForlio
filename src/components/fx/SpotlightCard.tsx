'use client'

import { useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

interface SpotlightCardProps {
    children: ReactNode
    className?: string
    spotlightColor?: string
    borderGlowColor?: string
    enableTilt?: boolean
    maxTilt?: number
}

export default function SpotlightCard({
    children,
    className = '',
    spotlightColor = 'rgba(99, 102, 241, 0.16)',
    borderGlowColor = 'rgba(34, 211, 238, 0.45)',
    enableTilt = false,
    maxTilt = 4,
}: SpotlightCardProps) {
    const prefersReducedMotion = useReducedMotion()
    const cardRef = useRef<HTMLDivElement>(null)
    const [isHovered, setIsHovered] = useState(false)

    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)
    const rawRotateX = useMotionValue(0)
    const rawRotateY = useMotionValue(0)

    const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24 })
    const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24 })

    const innerSpotlight = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 68%)`
    const borderSpotlight = useMotionTemplate`radial-gradient(260px circle at ${mouseX}px ${mouseY}px, ${borderGlowColor}, transparent 72%)`

    const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
        if (prefersReducedMotion || !cardRef.current) return
        const rect = cardRef.current.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top
        mouseX.set(x)
        mouseY.set(y)

        if (enableTilt) {
            const normX = (x / rect.width - 0.5) * 2
            const normY = (y / rect.height - 0.5) * 2
            rawRotateY.set(normX * maxTilt)
            rawRotateX.set(-normY * maxTilt)
        }
    }

    const handleMouseEnter = () => {
        if (!prefersReducedMotion) setIsHovered(true)
    }

    const handleMouseLeave = () => {
        setIsHovered(false)
        rawRotateX.set(0)
        rawRotateY.set(0)
    }

    const wantsFullHeight = /\bh-full\b/.test(className)

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            style={
                enableTilt && !prefersReducedMotion
                    ? {
                          rotateX,
                          rotateY,
                          transformPerspective: 1000,
                          transformStyle: 'preserve-3d',
                      }
                    : undefined
            }
            className={`relative rounded-[20px] p-[1px] group/spotlight transition-shadow duration-300 ${
                wantsFullHeight ? 'h-full ' : ''
            }${isHovered ? 'shadow-[0_20px_50px_rgba(0,0,0,0.42)]' : ''}`}
        >
            {/* Dynamic Cursor-Following Glowing Border Rim */}
            {!prefersReducedMotion && (
                <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[20px] transition-opacity duration-300"
                    style={{
                        background: borderSpotlight,
                        opacity: isHovered ? 1 : 0,
                    }}
                />
            )}

            {/* Inner Card Surface */}
            <div className={`relative h-full rounded-[19px] overflow-hidden ${className}`}>
                {/* Inner Radial Specular Spotlight */}
                {!prefersReducedMotion && (
                    <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
                        style={{
                            background: innerSpotlight,
                            opacity: isHovered ? 1 : 0,
                        }}
                    />
                )}

                {/* Subtle Diagonal Hover Glint */}
                {!prefersReducedMotion && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-0 opacity-0 group-hover/spotlight:opacity-100 transition-opacity duration-500 overflow-hidden"
                    >
                        <div className="absolute -inset-full bg-gradient-to-r from-transparent via-white/[0.045] to-transparent rotate-12 -translate-x-full group-hover/spotlight:translate-x-full transition-transform duration-1000 ease-out" />
                    </div>
                )}

                <div className="relative z-10 h-full flex flex-col">{children}</div>
            </div>
        </motion.div>
    )
}
