import type { Locale } from '@/lib/context/language-context'

export interface DescriptionSectionDef {
    key: 'problem' | 'solution' | 'impact'
    pattern: RegExp
    step: string
    label: string
    hrLabel: string
    itLabel: string
    accent: string
    badge: string
}

export interface ParsedDescriptionSection {
    def: DescriptionSectionDef
    body: string
    cleanPoints: string[]
    numberedItems: string[]
    dotItems: string[]
    mode: 'list' | 'dots' | 'text'
    compactSummary: string
}

const SECTION_DEFS: Record<Locale, DescriptionSectionDef[]> = {
    en: [
        {
            key: 'problem',
            pattern: /Problem\s*:/,
            step: '01',
            label: 'Problem',
            hrLabel: 'Business Challenge',
            itLabel: 'Root Cause & Bottleneck',
            accent: 'from-violet-500/14 to-transparent',
            badge: 'bg-violet-500/20 text-violet-200 border-violet-400/30',
        },
        {
            key: 'solution',
            pattern: /Solution\s*:/,
            step: '02',
            label: 'Solution',
            hrLabel: 'What Was Delivered',
            itLabel: 'Architecture & Implementation',
            accent: 'from-sky-500/14 to-transparent',
            badge: 'bg-sky-500/20 text-sky-200 border-sky-400/30',
        },
        {
            key: 'impact',
            pattern: /Measurable Impact\s*:/,
            step: '03',
            label: 'Impact',
            hrLabel: 'Business Results',
            itLabel: 'SLA & System Metrics',
            accent: 'from-emerald-500/14 to-transparent',
            badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
        },
    ],
    th: [
        {
            key: 'problem',
            pattern: /ปัญหา\s*:/,
            step: '01',
            label: 'ปัญหา',
            hrLabel: 'ปัญหาที่ธุรกิจเจอ',
            itLabel: 'Root Cause / ปัญหาเชิงระบบ',
            accent: 'from-violet-500/14 to-transparent',
            badge: 'bg-violet-500/20 text-violet-200 border-violet-400/30',
        },
        {
            key: 'solution',
            pattern: /แก้ปัญหาด้วย\s*:/,
            step: '02',
            label: 'แนวทาง',
            hrLabel: 'สิ่งที่สร้างและส่งมอบ',
            itLabel: 'Architecture & การพัฒนา',
            accent: 'from-sky-500/14 to-transparent',
            badge: 'bg-sky-500/20 text-sky-200 border-sky-400/30',
        },
        {
            key: 'impact',
            pattern: /วัดผลได้\s*:/,
            step: '03',
            label: 'ผลลัพธ์',
            hrLabel: 'ผลลัพธ์ที่วัดผลได้จริง',
            itLabel: 'SLA & ตัวชี้วัดประสิทธิภาพ',
            accent: 'from-emerald-500/14 to-transparent',
            badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
        },
    ],
}

export function cleanLeadingBullet(text: string): string {
    return text
        .replace(/^[\s\-–—•*·]+/, '')
        .replace(/\s+/g, ' ')
        .trim()
}

export function clampSummaryText(value: string, maxChars = 130): string {
    const normalized = cleanLeadingBullet(value)
    if (normalized.length <= maxChars) return normalized
    return `${normalized.slice(0, maxChars).trim()}...`
}

export function parseProjectDescription(
    raw: string,
    locale: Locale
): ParsedDescriptionSection[] {
    if (!raw.trim()) return []

    const localesToTry: Locale[] = locale === 'en' ? ['en', 'th'] : ['th', 'en']

    for (const candidateLocale of localesToTry) {
        const defs = SECTION_DEFS[candidateLocale]
        const splitRegex = new RegExp(`(${defs.map((s) => s.pattern.source).join('|')})`, 'g')
        const parts = raw.split(splitRegex).filter((part) => part.trim())

        const sections: ParsedDescriptionSection[] = []
        let index = 0

        while (index < parts.length) {
            const matchedIndex = defs.findIndex((section) => section.pattern.test(parts[index]))
            if (matchedIndex !== -1) {
                // "1)item 2)item" typed without a space after the bracket would stay one
                // long line and get clipped on the card, so give each marker its space.
                const rawBody = (parts[index + 1] || '')
                    .trim()
                    .replace(/(^|\s)(\d{1,2}\))(?=\S)/g, '$1$2 ')
                const cleanedBody = cleanLeadingBullet(rawBody)

                const numberedItems = rawBody
                    .split(/(?=\d+\)\s|\d+\.\s)/)
                    .map((item) => cleanLeadingBullet(item.replace(/^\d+[.)]\s*/, '')))
                    .filter(Boolean)

                const dotItems = rawBody
                    .split(/\s*[·•]\s*/)
                    .map((item) => cleanLeadingBullet(item))
                    .filter(Boolean)

                const lineBulletItems = rawBody
                    .split(/\n+/)
                    .map((line) => cleanLeadingBullet(line))
                    .filter(Boolean)

                const mode: ParsedDescriptionSection['mode'] =
                    numberedItems.length > 1
                        ? 'list'
                        : dotItems.length > 1
                          ? 'dots'
                          : lineBulletItems.length > 1
                            ? 'list'
                            : 'text'

                const cleanPoints =
                    numberedItems.length > 1
                        ? numberedItems
                        : dotItems.length > 1
                          ? dotItems
                          : lineBulletItems.length > 1
                            ? lineBulletItems
                            : [cleanedBody].filter(Boolean)

                const compactSummary =
                    cleanPoints.length > 1
                        ? clampSummaryText(cleanPoints.slice(0, 2).join(' · '), 135)
                        : clampSummaryText(cleanedBody, 135)

                sections.push({
                    def: SECTION_DEFS[locale][matchedIndex],
                    body: cleanedBody,
                    cleanPoints,
                    numberedItems: numberedItems.length > 1 ? numberedItems : lineBulletItems,
                    dotItems,
                    mode,
                    compactSummary,
                })
                index += 2
            } else {
                index++
            }
        }

        if (sections.length > 0) {
            return sections
        }
    }

    return []
}
