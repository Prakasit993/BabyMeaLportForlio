'use client'

import { useId } from 'react'

interface BrandLogoProps {
    className?: string
    title?: string
}

export default function BrandLogo({ className = 'w-8 h-8', title }: BrandLogoProps) {
    const uid = useId().replace(/:/g, '')
    const bgId = `pk-bg-${uid}`
    const cyanId = `pk-cyan-${uid}`
    const violetId = `pk-violet-${uid}`
    const borderId = `pk-border-${uid}`
    const letterId = `pk-letter-${uid}`
    const nodeGlowId = `pk-node-glow-${uid}`
    const nodeCoreId = `pk-node-core-${uid}`

    return (
        <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            role={title ? 'img' : undefined}
            aria-label={title}
            aria-hidden={title ? undefined : true}
        >
            {title && <title>{title}</title>}
            <defs>
                <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#131a40" />
                    <stop offset="55%" stopColor="#0b0f28" />
                    <stop offset="100%" stopColor="#070815" />
                </linearGradient>
                <radialGradient
                    id={cyanId}
                    cx="0"
                    cy="0"
                    r="1"
                    gradientUnits="userSpaceOnUse"
                    gradientTransform="translate(15 13) rotate(45) scale(34)"
                >
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                </radialGradient>
                <radialGradient
                    id={violetId}
                    cx="0"
                    cy="0"
                    r="1"
                    gradientUnits="userSpaceOnUse"
                    gradientTransform="translate(50 51) rotate(-135) scale(30)"
                >
                    <stop offset="0%" stopColor="#a855f7" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                </radialGradient>
                <linearGradient id={borderId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
                <linearGradient id={letterId} x1="16" y1="15" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="52%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#c084fc" />
                </linearGradient>
                <radialGradient
                    id={nodeGlowId}
                    cx="0"
                    cy="0"
                    r="1"
                    gradientUnits="userSpaceOnUse"
                    gradientTransform="translate(43.5 45.5) scale(10)"
                >
                    <stop offset="0%" stopColor="#34d399" stopOpacity="0.65" />
                    <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
                </radialGradient>
                <linearGradient id={nodeCoreId} x1="39" y1="41" x2="48" y2="50" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#6ee7b7" />
                    <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
            </defs>

            <rect x="2.5" y="2.5" width="59" height="59" rx="16" fill={`url(#${bgId})`} />
            <rect x="2.5" y="2.5" width="59" height="59" rx="16" fill={`url(#${cyanId})`} />
            <rect x="2.5" y="2.5" width="59" height="59" rx="16" fill={`url(#${violetId})`} />
            <rect
                x="2.5"
                y="2.5"
                width="59"
                height="59"
                rx="16"
                stroke={`url(#${borderId})`}
                strokeWidth="2.6"
            />

            <path
                d="M12.5 41.5 C16.5 52.5 31 56.5 43.5 45.5"
                stroke="#818cf8"
                strokeOpacity="0.32"
                strokeWidth="1.5"
                strokeLinecap="round"
            />

            <path
                d="M21 47 V17 H34 C41.6 17 46 21.1 46 27.3 C46 33.5 41.6 37.6 34 37.6 H21"
                stroke={`url(#${letterId})`}
                strokeWidth="7.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            <circle cx="43.5" cy="45.5" r="9.5" fill={`url(#${nodeGlowId})`} />
            <circle cx="43.5" cy="45.5" r="4.5" fill={`url(#${nodeCoreId})`} />
            <circle cx="42.3" cy="44.3" r="1.4" fill="#ecfdf5" fillOpacity="0.9" />
        </svg>
    )
}
