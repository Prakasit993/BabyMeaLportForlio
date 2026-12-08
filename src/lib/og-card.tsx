import { ImageResponse } from 'next/og'
import { createClient } from '@/lib/supabase/server'

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = 'image/png'

async function fetchAvatarDataUri(): Promise<string | null> {
    try {
        const supabase = await createClient()
        const { data } = await supabase
            .from('portfolio_profile')
            .select('avatar_url')
            .single()

        const avatarUrl = data?.avatar_url
        if (!avatarUrl || !avatarUrl.startsWith('http')) return null

        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 3500)
        try {
            const res = await fetch(avatarUrl, { signal: controller.signal })
            if (!res.ok) return null
            const contentType = res.headers.get('content-type') || 'image/png'
            const buffer = Buffer.from(await res.arrayBuffer())
            return `data:${contentType};base64,${buffer.toString('base64')}`
        } finally {
            clearTimeout(timer)
        }
    } catch {
        return null
    }
}

export async function renderPortfolioOgImage(): Promise<ImageResponse> {
    const avatarDataUri = await fetchAvatarDataUri()

    const badges = [
        'Next.js',
        'PHP / Laravel',
        'Supabase',
        'Claude AI',
        'n8n',
        'Cloudflare',
    ]

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    position: 'relative',
                    overflow: 'hidden',
                    backgroundColor: '#070815',
                    backgroundImage:
                        'radial-gradient(circle at 14% 18%, rgba(56, 189, 248, 0.24) 0%, transparent 45%), radial-gradient(circle at 86% 82%, rgba(168, 85, 247, 0.26) 0%, transparent 48%), radial-gradient(circle at 72% 24%, rgba(99, 102, 241, 0.22) 0%, transparent 42%)',
                    padding: '54px 64px',
                    fontFamily: 'sans-serif',
                    color: '#f8fafc',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                {/* Subtle Cosmic Border Frame */}
                <div
                    style={{
                        position: 'absolute',
                        top: 20,
                        left: 20,
                        right: 20,
                        bottom: 20,
                        borderRadius: 28,
                        border: '1px solid rgba(148, 163, 184, 0.16)',
                        display: 'flex',
                    }}
                />

                {/* Top Gradient Beam */}
                <div
                    style={{
                        position: 'absolute',
                        top: 20,
                        left: 160,
                        right: 160,
                        height: 2,
                        backgroundImage:
                            'linear-gradient(90deg, transparent, #38bdf8, #6366f1, #a855f7, transparent)',
                        display: 'flex',
                    }}
                />

                {/* Left Column: Identity & Value Prop */}
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        width: 680,
                        height: '100%',
                        paddingTop: 10,
                        paddingBottom: 10,
                    }}
                >
                    {/* Top Brand Lockup */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
                            <defs>
                                <linearGradient id="ogBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#131a40" />
                                    <stop offset="100%" stopColor="#070815" />
                                </linearGradient>
                                <linearGradient id="ogRim" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#38bdf8" />
                                    <stop offset="50%" stopColor="#6366f1" />
                                    <stop offset="100%" stopColor="#a855f7" />
                                </linearGradient>
                                <linearGradient id="ogP" x1="16" y1="15" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#38bdf8" />
                                    <stop offset="52%" stopColor="#818cf8" />
                                    <stop offset="100%" stopColor="#c084fc" />
                                </linearGradient>
                            </defs>
                            <rect x="2.5" y="2.5" width="59" height="59" rx="16" fill="url(#ogBg)" stroke="url(#ogRim)" strokeWidth="2.8" />
                            <path d="M21 47 V17 H34 C41.6 17 46 21.1 46 27.3 C46 33.5 41.6 37.6 34 37.6 H21" stroke="url(#ogP)" strokeWidth="7.4" strokeLinecap="round" strokeLinejoin="round" />
                            <circle cx="43.5" cy="45.5" r="4.6" fill="#34d399" />
                        </svg>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span
                                style={{
                                    fontSize: 20,
                                    fontWeight: 700,
                                    color: '#e2e8f0',
                                    letterSpacing: '-0.01em',
                                }}
                            >
                                mybabymeal.com
                            </span>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    padding: '6px 14px',
                                    borderRadius: 999,
                                    backgroundColor: 'rgba(16, 185, 129, 0.14)',
                                    border: '1px solid rgba(52, 211, 153, 0.35)',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    color: '#6ee7b7',
                                }}
                            >
                                <div
                                    style={{
                                        width: 8,
                                        height: 8,
                                        borderRadius: 999,
                                        backgroundColor: '#34d399',
                                    }}
                                />
                                <span>Available for Projects</span>
                            </div>
                        </div>
                    </div>

                    {/* Main Headline Block */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <span
                            style={{
                                fontSize: 18,
                                fontWeight: 700,
                                letterSpacing: '0.18em',
                                color: '#38bdf8',
                            }}
                        >
                            PRAKASIT KANGTHIN
                        </span>

                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                fontSize: 54,
                                fontWeight: 800,
                                lineHeight: 1.12,
                                letterSpacing: '-0.025em',
                            }}
                        >
                            <span style={{ color: '#ffffff' }}>IT Operations, Web &</span>
                            <span
                                style={{
                                    color: '#818cf8',
                                }}
                            >
                                Marketing Data Systems
                            </span>
                        </div>

                        <p
                            style={{
                                margin: 0,
                                fontSize: 21,
                                lineHeight: 1.48,
                                color: '#cbd5e1',
                                maxWidth: 640,
                            }}
                        >
                            Building reliable web applications, Supabase marketing data pipelines, and Claude AI automation that tie ad performance to real revenue.
                        </p>
                    </div>

                    {/* Tech Stack Badges */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        {badges.map((badge) => (
                            <div
                                key={badge}
                                style={{
                                    display: 'flex',
                                    padding: '8px 16px',
                                    borderRadius: 999,
                                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                                    border: '1px solid rgba(148, 163, 184, 0.24)',
                                    fontSize: 15,
                                    fontWeight: 600,
                                    color: '#e2e8f0',
                                }}
                            >
                                {badge}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Column: Orbital Avatar Showcase */}
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 360,
                        height: '100%',
                    }}
                >
                    {/* Strictly Concentric Orbital Ring + Avatar Container */}
                    <div
                        style={{
                            position: 'relative',
                            width: 336,
                            height: 336,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        {/* Outer Dashed Orbital Ring */}
                        <div
                            style={{
                                position: 'absolute',
                                top: 2,
                                left: 2,
                                width: 332,
                                height: 332,
                                borderRadius: 999,
                                border: '1.5px dashed rgba(129, 140, 248, 0.35)',
                                display: 'flex',
                            }}
                        />

                        {/* Inner Subtle Orbital Ring */}
                        <div
                            style={{
                                position: 'absolute',
                                top: 27,
                                left: 27,
                                width: 282,
                                height: 282,
                                borderRadius: 999,
                                border: '1px solid rgba(56, 189, 248, 0.24)',
                                display: 'flex',
                            }}
                        />

                        {/* Cyan Satellite Dot */}
                        <div
                            style={{
                                position: 'absolute',
                                top: 44,
                                right: 34,
                                width: 14,
                                height: 14,
                                borderRadius: 999,
                                backgroundColor: '#38bdf8',
                                boxShadow: '0 0 18px #38bdf8',
                                display: 'flex',
                            }}
                        />

                        {/* Emerald Satellite Dot */}
                        <div
                            style={{
                                position: 'absolute',
                                bottom: 52,
                                left: 24,
                                width: 11,
                                height: 11,
                                borderRadius: 999,
                                backgroundColor: '#34d399',
                                boxShadow: '0 0 14px #34d399',
                                display: 'flex',
                            }}
                        />

                        {/* Gradient Avatar Ring */}
                        <div
                            style={{
                                width: 242,
                                height: 242,
                                borderRadius: 999,
                                padding: 5,
                                backgroundImage:
                                    'linear-gradient(135deg, #38bdf8 0%, #6366f1 52%, #a855f7 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 24px 64px rgba(99, 102, 241, 0.38)',
                            }}
                        >
                            {avatarDataUri ? (
                                <img
                                    src={avatarDataUri}
                                    alt="Prakasit Kangthin"
                                    width={232}
                                    height={232}
                                    style={{
                                        width: 232,
                                        height: 232,
                                        borderRadius: 999,
                                        objectFit: 'cover',
                                        objectPosition: 'top',
                                        backgroundColor: '#0b0f26',
                                    }}
                                />
                            ) : (
                                <div
                                    style={{
                                        width: 232,
                                        height: 232,
                                        borderRadius: 999,
                                        backgroundColor: '#0b0f26',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: 96,
                                        fontWeight: 800,
                                        color: '#38bdf8',
                                    }}
                                >
                                    P
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Floating Role Pill */}
                    <div
                        style={{
                            marginTop: 18,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '10px 20px',
                            borderRadius: 999,
                            backgroundColor: 'rgba(15, 23, 42, 0.85)',
                            border: '1px solid rgba(129, 140, 248, 0.35)',
                            fontSize: 15,
                            fontWeight: 600,
                            color: '#e2e8f0',
                        }}
                    >
                        <span style={{ color: '#38bdf8' }}>5+ Yrs Banking</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>IT & AI Data</span>
                    </div>
                </div>
            </div>
        ),
        {
            ...OG_SIZE,
        }
    )
}
