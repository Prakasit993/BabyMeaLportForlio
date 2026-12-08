'use client'

import { useEffect, useRef } from 'react'

interface NodePoint {
    x: number
    y: number
    vx: number
    vy: number
    radius: number
    color: string
    phase: number
}

interface DataPulse {
    fromIndex: number
    toIndex: number
    progress: number
    speed: number
    color: string
}

const NODE_COLORS = ['#818cf8', '#a78bfa', '#22d3ee']

export default function AmbientMeshCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
        const finePointerQuery = window.matchMedia('(pointer: fine)')

        let width = window.innerWidth
        let height = window.innerHeight
        let dpr = Math.min(window.devicePixelRatio || 1, 2)
        let rafId = 0
        let nodes: NodePoint[] = []
        let pulses: DataPulse[] = []

        const mouse = {
            x: -9999,
            y: -9999,
            active: false,
        }

        const createNodes = () => {
            const area = width * height
            const isSmallScreen = width < 768
            const targetCount = isSmallScreen
                ? Math.min(26, Math.max(16, Math.floor(area / 28000)))
                : Math.min(54, Math.max(30, Math.floor(area / 26000)))

            nodes = Array.from({ length: targetCount }, (_, idx) => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.34,
                vy: (Math.random() - 0.5) * 0.34,
                radius: 1.5 + (idx % 3) * 0.6,
                color: NODE_COLORS[idx % NODE_COLORS.length],
                phase: Math.random() * Math.PI * 2,
            }))
            pulses = []
        }

        const resize = () => {
            width = window.innerWidth
            height = window.innerHeight
            dpr = Math.min(window.devicePixelRatio || 1, 2)
            canvas.width = Math.floor(width * dpr)
            canvas.height = Math.floor(height * dpr)
            canvas.style.width = `${width}px`
            canvas.style.height = `${height}px`
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            createNodes()
        }

        const connectionDistance = () => (width < 768 ? 118 : 155)
        const mouseRadius = 210

        const drawFrame = (time: number, animatePositions: boolean) => {
            ctx.clearRect(0, 0, width, height)
            const maxDist = connectionDistance()
            const maxDistSq = maxDist * maxDist

            // Update node positions
            if (animatePositions) {
                for (let i = 0; i < nodes.length; i++) {
                    const n = nodes[i]
                    n.x += n.vx
                    n.y += n.vy

                    // Gentle cursor attraction on desktop
                    if (mouse.active && finePointerQuery.matches) {
                        const dx = mouse.x - n.x
                        const dy = mouse.y - n.y
                        const distSq = dx * dx + dy * dy
                        if (distSq > 25 && distSq < mouseRadius * mouseRadius) {
                            const dist = Math.sqrt(distSq)
                            const pull = (1 - dist / mouseRadius) * 0.018
                            n.x += dx * pull
                            n.y += dy * pull
                        }
                    }

                    // Soft edge wrap
                    if (n.x < -20) n.x = width + 20
                    if (n.x > width + 20) n.x = -20
                    if (n.y < -20) n.y = height + 20
                    if (n.y > height + 20) n.y = -20
                }
            }

            // Draw connecting edges & spawn occasional data packets
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i]
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j]
                    const dx = a.x - b.x
                    const dy = a.y - b.y
                    const distSq = dx * dx + dy * dy
                    if (distSq < maxDistSq) {
                        const ratio = 1 - Math.sqrt(distSq) / maxDist
                        ctx.beginPath()
                        ctx.moveTo(a.x, a.y)
                        ctx.lineTo(b.x, b.y)
                        ctx.strokeStyle = `rgba(129, 140, 248, ${(ratio * 0.22).toFixed(3)})`
                        ctx.lineWidth = 0.85
                        ctx.stroke()

                        if (animatePositions && pulses.length < 7 && Math.random() < 0.0014) {
                            pulses.push({
                                fromIndex: i,
                                toIndex: j,
                                progress: 0,
                                speed: 0.012 + Math.random() * 0.012,
                                color: Math.random() > 0.45 ? '#22d3ee' : '#a78bfa',
                            })
                        }
                    }
                }

                // Luminous links to mouse pointer
                if (mouse.active && finePointerQuery.matches) {
                    const mdx = mouse.x - a.x
                    const mdy = mouse.y - a.y
                    const mDistSq = mdx * mdx + mdy * mdy
                    if (mDistSq < mouseRadius * mouseRadius) {
                        const mRatio = 1 - Math.sqrt(mDistSq) / mouseRadius
                        ctx.beginPath()
                        ctx.moveTo(a.x, a.y)
                        ctx.lineTo(mouse.x, mouse.y)
                        ctx.strokeStyle = `rgba(34, 211, 238, ${(mRatio * 0.34).toFixed(3)})`
                        ctx.lineWidth = 1
                        ctx.stroke()
                    }
                }
            }

            // Animate traveling automation data pulses along edges
            if (animatePositions && pulses.length > 0) {
                for (let i = pulses.length - 1; i >= 0; i--) {
                    const p = pulses[i]
                    p.progress += p.speed
                    const from = nodes[p.fromIndex]
                    const to = nodes[p.toIndex]
                    if (!from || !to || p.progress >= 1) {
                        pulses.splice(i, 1)
                        continue
                    }

                    const dx = to.x - from.x
                    const dy = to.y - from.y
                    if (dx * dx + dy * dy > maxDistSq * 1.4) {
                        pulses.splice(i, 1)
                        continue
                    }

                    const px = from.x + dx * p.progress
                    const py = from.y + dy * p.progress

                    ctx.beginPath()
                    ctx.arc(px, py, 2.2, 0, Math.PI * 2)
                    ctx.fillStyle = p.color
                    ctx.shadowColor = p.color
                    ctx.shadowBlur = 10
                    ctx.fill()
                    ctx.shadowBlur = 0
                }
            }

            // Draw glowing nodes
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i]
                const pulseScale = animatePositions
                    ? 0.85 + Math.sin(time * 0.002 + n.phase) * 0.25
                    : 1
                ctx.beginPath()
                ctx.arc(n.x, n.y, n.radius * pulseScale, 0, Math.PI * 2)
                ctx.fillStyle = n.color
                ctx.globalAlpha = 0.65
                ctx.fill()
                ctx.globalAlpha = 1
            }
        }

        const handleMouseMove = (event: MouseEvent) => {
            mouse.x = event.clientX
            mouse.y = event.clientY
            mouse.active = true
        }

        const handleMouseLeave = () => {
            mouse.active = false
        }

        const loop = (time: number) => {
            if (!document.hidden && !reducedMotionQuery.matches) {
                drawFrame(time, true)
            }
            rafId = window.requestAnimationFrame(loop)
        }

        resize()

        if (reducedMotionQuery.matches) {
            drawFrame(0, false)
        } else {
            rafId = window.requestAnimationFrame(loop)
        }

        const handleResize = () => {
            resize()
            if (reducedMotionQuery.matches) {
                drawFrame(0, false)
            }
        }

        window.addEventListener('resize', handleResize, { passive: true })
        window.addEventListener('mousemove', handleMouseMove, { passive: true })
        document.addEventListener('mouseleave', handleMouseLeave)

        return () => {
            window.cancelAnimationFrame(rafId)
            window.removeEventListener('resize', handleResize)
            window.removeEventListener('mousemove', handleMouseMove)
            document.removeEventListener('mouseleave', handleMouseLeave)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 -z-[1] pointer-events-none opacity-80 print:hidden"
        />
    )
}
