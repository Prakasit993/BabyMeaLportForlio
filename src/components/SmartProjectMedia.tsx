'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { CategoryIcon } from '@/components/Icons'
import type { Project, ProjectCategory } from '@/lib/types'

type MediaOrientation = 'portrait' | 'landscape'
const SPEED_OPTIONS = [1, 1.5, 2] as const

interface SmartProjectMediaProps {
    project: Project
    category: ProjectCategory
    categoryLabel: string
    title: string
    variant?: 'card' | 'modal'
    onOpenFull?: () => void
}

function formatHostLabel(url?: string | null): string {
    if (!url) return 'internal.system'
    try {
        return new URL(url).hostname.replace(/^www\./, '')
    } catch {
        return 'live.app'
    }
}

export default function SmartProjectMedia({
    project,
    category,
    categoryLabel,
    title,
    variant = 'card',
    onOpenFull,
}: SmartProjectMediaProps) {
    const prefersReducedMotion = useReducedMotion()
    const videoRef = useRef<HTMLVideoElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)

    const [orientation, setOrientation] = useState<MediaOrientation>('landscape')
    const [mediaRatio, setMediaRatio] = useState<number>(9 / 16)
    const [detected, setDetected] = useState(false)
    const [isPlaying, setIsPlaying] = useState(false)
    const [userPaused, setUserPaused] = useState(false)
    const [progress, setProgress] = useState(0)
    const [speedIndex, setSpeedIndex] = useState(0)

    const hasVideo = Boolean(project.video_url)
    const hasImage = Boolean(project.image_url)
    const hostLabel = formatHostLabel(project.link_url)
    const playbackRate = SPEED_OPTIONS[speedIndex]

    const detectDimensions = (width: number, height: number) => {
        if (!width || !height) return
        const isVertical = height > width * 1.05
        setOrientation(isVertical ? 'portrait' : 'landscape')
        if (isVertical) {
            const ratio = Math.min(Math.max(width / height, 0.46), 0.72)
            setMediaRatio(ratio)
        }
        setDetected(true)
    }

    // Handle cached video metadata already loaded on mount
    useEffect(() => {
        const video = videoRef.current
        if (!video) return
        if (video.videoWidth > 0 && video.videoHeight > 0) {
            detectDimensions(video.videoWidth, video.videoHeight)
        }
    }, [project.video_url])

    // The cover image is tiny compared with the video, so use it to pick the
    // phone / browser frame early; the video's own metadata still has the last word.
    useEffect(() => {
        if (!project.video_url || !project.image_url) return
        const probe = new window.Image()
        probe.onload = () => detectDimensions(probe.naturalWidth, probe.naturalHeight)
        probe.src = project.image_url
        return () => {
            probe.onload = null
        }
    }, [project.video_url, project.image_url])

    // Sync playback rate
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = playbackRate
        }
    }, [playbackRate, orientation])

    // Viewport smart auto-play on card previews
    useEffect(() => {
        if (variant !== 'card' || !hasVideo) return
        const video = videoRef.current
        const stage = stageRef.current
        if (!video || !stage) return

        if (prefersReducedMotion || userPaused) {
            video.pause()
            return
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0]
                if (!entry) return
                if (entry.isIntersecting) {
                    video.playbackRate = playbackRate
                    video.play().catch(() => {
                        // Autoplay blocked by browser policy
                    })
                } else {
                    video.pause()
                }
            },
            { threshold: 0.25 }
        )

        observer.observe(stage)
        return () => observer.disconnect()
    }, [variant, hasVideo, prefersReducedMotion, userPaused, orientation, playbackRate])

    const togglePlay = (e: React.MouseEvent) => {
        e.stopPropagation()
        const video = videoRef.current
        if (!video) return
        if (video.paused) {
            setUserPaused(false)
            video.play().catch(() => {})
        } else {
            setUserPaused(true)
            video.pause()
        }
    }

    const cycleSpeed = (e: React.MouseEvent) => {
        e.stopPropagation()
        setSpeedIndex((prev) => (prev + 1) % SPEED_OPTIONS.length)
    }

    const handleTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
        const video = e.currentTarget
        if (video.duration > 0) {
            setProgress((video.currentTime / video.duration) * 100)
        }
    }

    // Empty Fallback Stage (compact, balanced)
    if (!hasVideo && !hasImage) {
        return (
            <div
                ref={stageRef}
                className={`relative w-full h-full min-h-[210px] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-950/75 via-[#0c1026] to-violet-950/75 flex flex-col items-center justify-center gap-3 p-6 ${
                    variant === 'modal' ? 'aspect-[16/9] max-h-[300px]' : 'lg:max-h-[260px] lg:my-auto'
                }`}
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.35),transparent_65%)]"
                />
                <div className="relative w-16 h-16 rounded-2xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300 group-hover:scale-105 transition-transform duration-300">
                    <CategoryIcon category={category} className="w-8 h-8" />
                </div>
                <span className="relative text-xs font-semibold text-slate-300 tracking-wide">
                    {categoryLabel}
                </span>
            </div>
        )
    }

    const isPortrait = orientation === 'portrait'

    // PORTRAIT MODE -> Large, Crystal-Clear Smartphone Mockup (~225x400px on card, ~275x490px in modal!)
    if (isPortrait) {
        const screenHeightPx = variant === 'modal' ? 460 : 380
        const phoneScreenWidthPx = Math.round(screenHeightPx * mediaRatio)

        return (
            <div
                ref={stageRef}
                className={`relative w-full h-full rounded-2xl overflow-hidden border border-white/10 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.22)_0%,rgba(12,16,38,0.94)_58%,rgba(7,8,21,0.98)_100%)] flex flex-col items-center justify-center gap-3.5 px-4 py-5 ${
                    variant === 'modal' ? 'min-h-[540px]' : 'min-h-[450px]'
                }`}
            >
                {/* Studio dot grid + subtle glow halo behind phone */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-30"
                    style={{
                        backgroundImage:
                            'radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)',
                        backgroundSize: '18px 18px',
                    }}
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute w-64 h-64 rounded-full bg-gradient-to-tr from-indigo-500/30 via-cyan-400/20 to-violet-500/30 blur-3xl"
                />

                {/* Top-Left Studio Label */}
                <span className="pointer-events-none absolute top-3.5 left-3.5 z-20 px-2.5 py-1 rounded-lg bg-black/55 backdrop-blur-md border border-white/12 text-[10px] font-semibold text-slate-200 tracking-wide">
                    Mobile UI
                </span>

                {/* Large, Readable Smartphone Bezel */}
                <div
                    style={{
                        width: `${phoneScreenWidthPx + 12}px`,
                        maxWidth: '100%',
                    }}
                    onClick={variant === 'card' ? onOpenFull : undefined}
                    className={`relative z-10 shrink-0 rounded-[28px] p-[5px] bg-gradient-to-b from-white/35 via-slate-500/40 to-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.75),0_0_28px_rgba(99,102,241,0.24)] transition-transform duration-500 ${
                        variant === 'card' ? 'cursor-pointer group-hover:scale-[1.02]' : ''
                    }`}
                >
                    <div className="w-full rounded-[23px] bg-[#060811] border border-black/80 overflow-hidden flex flex-col">
                        {/* Slim Top Bezel with Dynamic Island */}
                        <div
                            aria-hidden="true"
                            className="shrink-0 h-5 bg-[#080a16] flex items-center justify-center border-b border-white/[0.05]"
                        >
                            <span className="w-12 h-2 rounded-full bg-white/15" />
                        </div>

                        {/* Edge-to-Edge Uncropped Portrait Media Screen */}
                        <div
                            style={{
                                width: `${phoneScreenWidthPx}px`,
                                height: `${screenHeightPx}px`,
                                maxWidth: '100%',
                            }}
                            className="relative bg-black overflow-hidden flex items-center justify-center"
                        >
                            {hasVideo ? (
                                <video
                                    ref={videoRef}
                                    src={project.video_url || undefined}
                                    poster={project.image_url || undefined}
                                    preload="metadata"
                                    autoPlay={variant === 'card' && !prefersReducedMotion}
                                    muted={variant === 'card'}
                                    loop={variant === 'card'}
                                    controls={variant === 'modal'}
                                    playsInline
                                    onPlay={() => setIsPlaying(true)}
                                    onPause={() => setIsPlaying(false)}
                                    onTimeUpdate={handleTimeUpdate}
                                    onLoadedMetadata={(e) =>
                                        detectDimensions(
                                            e.currentTarget.videoWidth,
                                            e.currentTarget.videoHeight
                                        )
                                    }
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <img
                                    src={project.image_url || undefined}
                                    alt={title}
                                    loading={variant === 'card' ? 'lazy' : 'eager'}
                                    onLoad={(e) =>
                                        detectDimensions(
                                            e.currentTarget.naturalWidth,
                                            e.currentTarget.naturalHeight
                                        )
                                    }
                                    className="w-full h-full object-contain"
                                />
                            )}
                        </div>

                        {/* Slim Bottom Home Bar + Subtle Progress Line */}
                        <div className="shrink-0 h-4 bg-[#080a16] flex flex-col items-center justify-center border-t border-white/[0.05] relative">
                            {hasVideo && variant === 'card' && (
                                <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10">
                                    <div
                                        className="h-full bg-gradient-to-r from-indigo-400 to-cyan-300 transition-[width] duration-150"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            )}
                            <span className="w-11 h-[3px] rounded-full bg-white/25" aria-hidden="true" />
                        </div>
                    </div>
                </div>

                {/* Compact Non-Overlapping Video Mini Controls (Card Mode) */}
                {hasVideo && variant === 'card' && (
                    <div className="relative z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/12 shadow-lg">
                        <button
                            type="button"
                            onClick={togglePlay}
                            aria-label={isPlaying ? 'Pause demo video' : 'Play demo video'}
                            className="min-h-[28px] px-2 rounded-full text-[11px] font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                            <span>{isPlaying ? '⏸' : '▶'}</span>
                            <span>{isPlaying ? 'Pause' : 'Play'}</span>
                        </button>

                        <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

                        <button
                            type="button"
                            onClick={cycleSpeed}
                            aria-label="Change playback speed"
                            className="min-h-[28px] px-2 rounded-full text-[11px] font-mono font-semibold text-cyan-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                            {playbackRate}x
                        </button>

                        {onOpenFull && (
                            <>
                                <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        onOpenFull()
                                    }}
                                    aria-label="Expand video in cinema modal"
                                    className="min-h-[28px] px-2 rounded-full text-[11px] font-semibold text-indigo-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    ⛶ Full
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>
        )
    }

    // LANDSCAPE MODE -> Sleek macOS Browser Window Frame
    return (
        <div
            ref={stageRef}
            className={`relative w-full rounded-2xl overflow-hidden border border-white/12 bg-[#0b0f22] shadow-[0_16px_42px_rgba(0,0,0,0.48)] flex flex-col ${
                variant === 'modal' ? 'h-full aspect-[16/9] max-h-[460px]' : 'aspect-[16/10] my-auto'
            }`}
        >
            {/* macOS Minimalist Browser Chrome Bar */}
            <div className="shrink-0 h-8 px-3.5 bg-[#10152c] border-b border-white/[0.08] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400/75" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-300/75" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/75" />
                </div>

                <div className="flex-1 max-w-[60%] mx-auto px-2.5 py-0.5 rounded-md bg-black/35 border border-white/[0.06] text-[10px] font-mono text-slate-400 truncate text-center">
                    {hostLabel}
                </div>

                <div className="shrink-0 flex items-center gap-1.5">
                    {hasVideo && variant === 'card' && (
                        <>
                            <button
                                type="button"
                                onClick={togglePlay}
                                aria-label={isPlaying ? 'Pause video' : 'Play video'}
                                className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                            >
                                {isPlaying ? '⏸' : '▶'}
                            </button>
                            <button
                                type="button"
                                onClick={cycleSpeed}
                                aria-label="Change playback speed"
                                className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold text-cyan-300 hover:text-white hover:bg-white/10 cursor-pointer"
                            >
                                {playbackRate}x
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Browser Viewport */}
            <div
                onClick={variant === 'card' ? onOpenFull : undefined}
                className={`relative flex-1 min-h-0 bg-[#070914] overflow-hidden flex items-center justify-center ${
                    variant === 'card' && onOpenFull ? 'cursor-pointer' : ''
                }`}
            >
                {hasVideo ? (
                    <video
                        ref={videoRef}
                        src={project.video_url || undefined}
                        poster={project.image_url || undefined}
                        preload="metadata"
                        autoPlay={variant === 'card' && !prefersReducedMotion}
                        muted={variant === 'card'}
                        loop={variant === 'card'}
                        controls={variant === 'modal'}
                        playsInline
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        onTimeUpdate={handleTimeUpdate}
                        onLoadedMetadata={(e) =>
                            detectDimensions(
                                e.currentTarget.videoWidth,
                                e.currentTarget.videoHeight
                            )
                        }
                        className={`w-full h-full transition-all duration-500 ${
                            variant === 'modal'
                                ? 'object-contain bg-black'
                                : detected
                                  ? 'object-cover group-hover:scale-[1.02]'
                                  : 'object-contain'
                        }`}
                    />
                ) : (
                    <img
                        src={project.image_url || undefined}
                        alt={title}
                        loading={variant === 'card' ? 'lazy' : 'eager'}
                        onLoad={(e) =>
                            detectDimensions(
                                e.currentTarget.naturalWidth,
                                e.currentTarget.naturalHeight
                            )
                        }
                        className={`w-full h-full transition-transform duration-500 ${
                            variant === 'modal'
                                ? 'object-contain bg-black/50'
                                : 'object-cover group-hover:scale-[1.03]'
                        }`}
                    />
                )}

                {/* Bottom Glowing Progress Bar for Landscape Videos */}
                {hasVideo && variant === 'card' && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/10 pointer-events-none">
                        <div
                            className="h-full bg-gradient-to-r from-indigo-400 to-cyan-300 transition-[width] duration-150"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}
