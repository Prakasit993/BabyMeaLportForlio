import { useId } from 'react'
import type { SVGProps } from 'react'
import type { ProjectCategory } from '@/lib/types'

type IconProps = SVGProps<SVGSVGElement>
type BrandIconProps = IconProps & { branded?: boolean }

const baseStrokeProps: IconProps = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
}

export function GlobeIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M3.6 9h16.8M3.6 15h16.8" />
            <path d="M12 3a13.5 13.5 0 0 0 0 18 13.5 13.5 0 0 0 0-18Z" />
        </svg>
    )
}

export function DashboardIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <rect x="3" y="3" width="7" height="9" rx="1.5" />
            <rect x="14" y="3" width="7" height="5" rx="1.5" />
            <rect x="14" y="12" width="7" height="9" rx="1.5" />
            <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
    )
}

export function BotIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M12 3v3" />
            <rect x="4" y="7" width="16" height="12" rx="3" />
            <path d="M9 12h.01M15 12h.01" strokeWidth={2.4} />
            <path d="M9.5 15.5c.8.6 1.6.9 2.5.9s1.7-.3 2.5-.9" />
            <path d="M2 12h2M20 12h2" />
        </svg>
    )
}

export function WorkflowIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <rect x="3" y="4" width="6" height="6" rx="1.5" />
            <rect x="15" y="4" width="6" height="6" rx="1.5" />
            <rect x="9" y="14" width="6" height="6" rx="1.5" />
            <path d="M9 7h6M6 10v2a2 2 0 0 0 2 2h1M18 10v2a2 2 0 0 1-2 2h-1" />
        </svg>
    )
}

export function CategoryIcon({ category, className = 'w-5 h-5' }: { category: ProjectCategory; className?: string }) {
    switch (category) {
        case 'web_app':
            return <GlobeIcon className={className} />
        case 'dashboard':
            return <DashboardIcon className={className} />
        case 'ai_agent':
            return <BotIcon className={className} />
        case 'automation':
            return <WorkflowIcon className={className} />
    }
}

export function TargetIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="5" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </svg>
    )
}

export function BoltIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
        </svg>
    )
}

export function TrendUpIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M3 17l6-6 4 4 8-8" />
            <path d="M15 7h6v6" />
        </svg>
    )
}

export function ShieldCheckIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3Z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    )
}

export function UserIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20a8 8 0 0 1 16 0" />
        </svg>
    )
}

export function BriefcaseIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <path d="M3 12h18" />
        </svg>
    )
}

export function CalendarIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
    )
}

export function PhoneIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
        </svg>
    )
}

export function MailIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
        </svg>
    )
}

export function MessageIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
        </svg>
    )
}

export function LockIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 1 1 8 0v4" />
        </svg>
    )
}

export function UnlockIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
        </svg>
    )
}

export function CopyIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <rect x="9" y="9" width="12" height="12" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
    )
}

export function CheckIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="m5 12 5 5L20 7" />
        </svg>
    )
}

export function ArrowRightIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    )
}

export function ArrowUpRightIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M7 17 17 7M9 7h8v8" />
        </svg>
    )
}

export function ArrowUpIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
    )
}

export function CloseIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M18 6 6 18M6 6l12 12" />
        </svg>
    )
}

export function MenuIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
    )
}

export function EyeIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    )
}

export function EyeOffIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17.8 17.8 0 0 1-3.3 4.3" />
            <path d="M6.6 6.6A17.7 17.7 0 0 0 2 12s3.5 7 10 7a10.4 10.4 0 0 0 5.4-1.6" />
            <path d="m2 2 20 20" />
        </svg>
    )
}

export function LayersIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
            <path d="m3 12 9 4.5 9-4.5" />
            <path d="m3 16.5 9 4.5 9-4.5" />
        </svg>
    )
}

export function CpuIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <rect x="6" y="6" width="12" height="12" rx="2" />
            <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" />
            <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
        </svg>
    )
}

export function ClockIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </svg>
    )
}

export function LogOutIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="m16 17 5-5-5-5M21 12H9" />
        </svg>
    )
}

export function RefreshIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
            <path d="M21 3v5h-5" />
        </svg>
    )
}

export function PlusIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M12 5v14M5 12h14" />
        </svg>
    )
}

export function TrashIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
        </svg>
    )
}

export function DownloadIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M12 3v12m0 0-4-4m4 4 4-4" />
            <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
    )
}

export function UploadIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M12 15V3m0 0-4 4m4-4 4 4" />
            <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
    )
}

export function FileTextIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" />
            <path d="M14 2v6h6M8 13h8M8 17h5M8 9h2" />
        </svg>
    )
}

export function PaperclipIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
        </svg>
    )
}

export function SendIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M22 2 11 13" />
            <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
        </svg>
    )
}

export function InboxIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M22 12h-6l-2 3h-4l-2-3H2" />
            <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z" />
        </svg>
    )
}

export function DatabaseIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
            <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
        </svg>
    )
}

export function SparklesIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M11 3 9.2 8.2 4 10l5.2 1.8L11 17l1.8-5.2L18 10l-5.2-1.8L11 3Z" />
            <path d="M19 15l-.8 2.2L16 18l2.2.8L19 21l.8-2.2L22 18l-2.2-.8L19 15Z" />
        </svg>
    )
}

export function PrinterIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" {...baseStrokeProps} {...props}>
            <path d="M6 9V3h12v6" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="7" rx="1" />
        </svg>
    )
}

export function GitHubIcon({ branded = false, ...props }: BrandIconProps) {
    const uid = useId().replace(/:/g, '')
    const gradId = `gh-grad-${uid}`

    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            {branded && (
                <defs>
                    <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#CBD5E1" />
                    </linearGradient>
                </defs>
            )}
            <path
                fill={branded ? `url(#${gradId})` : 'currentColor'}
                d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
            />
        </svg>
    )
}

export function LinkedInIcon({ branded = false, ...props }: BrandIconProps) {
    const uid = useId().replace(/:/g, '')
    const gradId = `li-grad-${uid}`

    if (branded) {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
                <defs>
                    <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#1D8FE1" />
                        <stop offset="100%" stopColor="#0A66C2" />
                    </linearGradient>
                </defs>
                <rect x="1" y="1" width="22" height="22" rx="5.5" fill={`url(#${gradId})`} />
                <rect
                    x="1.5"
                    y="1.5"
                    width="21"
                    height="21"
                    rx="5"
                    fill="none"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="0.75"
                />
                <circle cx="6.85" cy="7.2" r="1.45" fill="#FFFFFF" />
                <rect x="5.6" y="10.0" width="2.5" height="8.0" rx="0.45" fill="#FFFFFF" />
                <path
                    d="M10.2 10.0h2.4v1.12h.04c.38-.68 1.3-1.32 2.56-1.32 2.48 0 3.2 1.56 3.2 3.76V18h-2.54v-3.68c0-.94-.06-2.06-1.34-2.06-1.28 0-1.76.98-1.76 2V18H10.2v-8Z"
                    fill="#FFFFFF"
                />
            </svg>
        )
    }

    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
    )
}

export function LineIcon({ branded = false, ...props }: BrandIconProps) {
    const uid = useId().replace(/:/g, '')
    const gradId = `line-grad-${uid}`
    const maskId = `line-mask-${uid}`
    const bubblePath =
        'M44 21.8C44 12.86 35.03 5.6 24 5.6S4 12.86 4 21.8c0 8.02 7.12 14.74 16.73 16.01.65.14 1.54.43 1.76.99.2.5.13 1.29.06 1.8l-.28 1.74c-.09.51-.42 2.01 1.81 1.09 2.23-.91 12.01-7.07 16.39-12.1C43.41 28.01 44 25.02 44 21.8Z'

    const letterPaths = (
        <>
            <path d="M11.2 17.4V25.8H15.2" />
            <path d="M18.6 17.4V25.8" />
            <path d="M22.2 25.8V17.4L28.2 25.8V17.4" />
            <path d="M36.6 17.4H31.8V25.8H36.6M31.8 21.6H35.8" />
        </>
    )

    if (branded) {
        return (
            <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
                <defs>
                    <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#1AD967" />
                        <stop offset="55%" stopColor="#06C755" />
                        <stop offset="100%" stopColor="#04A847" />
                    </linearGradient>
                </defs>
                <path fill={`url(#${gradId})`} d={bubblePath} />
                <g
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    {letterPaths}
                </g>
            </svg>
        )
    }

    return (
        <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
            <defs>
                <mask id={maskId}>
                    <rect width="48" height="48" fill="#FFFFFF" />
                    <g
                        fill="none"
                        stroke="#000000"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        {letterPaths}
                    </g>
                </mask>
            </defs>
            <path fill="currentColor" mask={`url(#${maskId})`} d={bubblePath} />
        </svg>
    )
}

export function BrandMailIcon(props: IconProps) {
    const uid = useId().replace(/:/g, '')
    const gradId = `mail-bg-${uid}`

    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="50%" stopColor="#6366F1" />
                    <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
            </defs>
            <rect x="2" y="4.5" width="20" height="15" rx="4" fill={`url(#${gradId})`} />
            <rect
                x="2.5"
                y="5"
                width="19"
                height="14"
                rx="3.5"
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="0.75"
            />
            <path
                d="M4.2 17.2L8.8 13.1M19.8 17.2L15.2 13.1"
                fill="none"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1.2"
                strokeLinecap="round"
            />
            <path
                d="M3.5 6.8L12 12.6L20.5 6.8"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}
