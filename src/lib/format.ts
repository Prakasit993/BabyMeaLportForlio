import type { Locale } from '@/lib/context/language-context'

export function getLocalizedText(
    locale: Locale,
    thValue?: string | null,
    enValue?: string | null,
    fallback = ''
): string {
    if (locale === 'en') {
        return enValue?.trim() || thValue?.trim() || fallback
    }
    return thValue?.trim() || enValue?.trim() || fallback
}

export function formatLineUrl(line?: string | null): string {
    const trimmed = line?.trim()
    if (!trimmed) return ''
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        return trimmed
    }
    const cleanId = trimmed.replace(/^@+/, '')
    return `https://line.me/ti/p/~${encodeURIComponent(cleanId)}`
}

export function isValidHttpUrl(value: string): boolean {
    try {
        const url = new URL(value)
        return url.protocol === 'http:' || url.protocol === 'https:'
    } catch {
        return false
    }
}

export function formatFileSize(bytes?: number | null): string {
    if (!bytes || bytes <= 0) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function buildDownloadHref(fileUrl: string, fileName?: string): string {
    const params = new URLSearchParams({ url: fileUrl })
    if (fileName?.trim()) {
        params.set('filename', fileName.trim())
    }
    return `/api/download?${params.toString()}`
}

