'use client'

import { useMemo } from 'react'
import QRCode from 'qrcode'

interface QrCodeSvgProps {
    value: string
    size?: number
    className?: string
    fgColor?: string
    bgColor?: string
    title?: string
}

/**
 * Pure synchronous inline vector SVG QR Code generator.
 * Zero external network calls — renders instantly and prints at infinite DPI
 * even offline or inside mobile Android/iOS PDF print spoolers.
 */
export default function QrCodeSvg({
    value,
    size = 60,
    className = '',
    fgColor = '#0f172a',
    bgColor = '#ffffff',
    title,
}: QrCodeSvgProps) {
    const qrData = useMemo(() => {
        if (!value?.trim()) return null
        try {
            const qr = QRCode.create(value.trim(), { errorCorrectionLevel: 'M' })
            const moduleCount = qr.modules.size
            const data = qr.modules.data
            const margin = 2
            const viewBoxSize = moduleCount + margin * 2

            // Merge horizontally contiguous dark modules into compact SVG path commands
            const commands: string[] = []
            for (let y = 0; y < moduleCount; y++) {
                let x = 0
                while (x < moduleCount) {
                    if (data[y * moduleCount + x]) {
                        const startX = x
                        while (x < moduleCount && data[y * moduleCount + x]) {
                            x++
                        }
                        const runLen = x - startX
                        commands.push(`M${startX + margin} ${y + margin}h${runLen}v1h-${runLen}z`)
                    } else {
                        x++
                    }
                }
            }

            return {
                viewBoxSize,
                pathD: commands.join(''),
            }
        } catch {
            return null
        }
    }, [value])

    if (!qrData) return null

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${qrData.viewBoxSize} ${qrData.viewBoxSize}`}
            width={size}
            height={size}
            shapeRendering="crispEdges"
            className={className}
            role={title ? 'img' : undefined}
            aria-label={title}
            aria-hidden={title ? undefined : true}
        >
            {title && <title>{title}</title>}
            <rect width={qrData.viewBoxSize} height={qrData.viewBoxSize} fill={bgColor} />
            <path d={qrData.pathD} fill={fgColor} />
        </svg>
    )
}
