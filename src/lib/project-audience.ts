import type { Locale } from '@/lib/context/language-context'
import type { ParsedDescriptionSection } from '@/lib/project-description'
import type { Project, ProjectCategory } from '@/lib/types'

export type AudienceMode = 'balanced' | 'hr' | 'it'

interface TechTranslation {
    pattern: RegExp
    hrLabel: Record<Locale, string>
    layer: 'frontend' | 'backend' | 'automation' | 'integration' | 'ai'
}

const TECH_TRANSLATIONS: TechTranslation[] = [
    {
        pattern: /next\.?js|react|vue|nuxt|frontend/i,
        hrLabel: { th: 'เว็บใช้งานไว', en: 'Fast Web UI' },
        layer: 'frontend',
    },
    {
        pattern: /tailwind|css|ui\/ux|figma|responsive/i,
        hrLabel: { th: 'รองรับมือถือ', en: 'Mobile-Ready' },
        layer: 'frontend',
    },
    {
        pattern: /supabase|postgres|sql|database|db|firebase/i,
        hrLabel: { th: 'ฐานข้อมูลปลอดภัย', en: 'Cloud Database' },
        layer: 'backend',
    },
    {
        pattern: /auth|login|security|rbac|passkey/i,
        hrLabel: { th: 'ล็อกอินปลอดภัย', en: 'Secure Access' },
        layer: 'backend',
    },
    {
        pattern: /admin|cms|backoffice|back office|order|inventory|erp/i,
        hrLabel: { th: 'จัดการหลังบ้านเองได้', en: 'Admin Panel' },
        layer: 'backend',
    },
    {
        pattern: /n8n|make|zapier|automation|workflow/i,
        hrLabel: { th: 'ทำงานอัตโนมัติ', en: 'Auto Workflow' },
        layer: 'automation',
    },
    {
        pattern: /webhook|api|integration|sync/i,
        hrLabel: { th: 'เชื่อมข้อมูลข้ามระบบ', en: 'System Sync' },
        layer: 'integration',
    },
    {
        // "line" on its own or as a prefix (LINE, LineAPI, LINE OA), not "online" / "pipeline"
        pattern: /(^|[^a-z])line/i,
        hrLabel: { th: 'ใช้งานผ่าน LINE', en: 'Works in LINE' },
        layer: 'integration',
    },
    {
        pattern: /notify|notification|alert/i,
        hrLabel: { th: 'แจ้งเตือนอัตโนมัติ', en: 'Auto Alerts' },
        layer: 'integration',
    },
    {
        pattern: /sheet|googlesheet|excel|report/i,
        hrLabel: { th: 'ซิงก์รายงานอัตโนมัติ', en: 'Auto Reports' },
        layer: 'automation',
    },
    {
        pattern: /ai|llm|openai|claude|agent|chat|rag|langchain/i,
        hrLabel: { th: 'AI ช่วยตอบและวิเคราะห์', en: 'AI Assistant' },
        layer: 'ai',
    },
    {
        pattern: /monitor|uptime|dashboard|analytics|realtime|real-time|kpi/i,
        hrLabel: { th: 'ติดตามผลเรียลไทม์', en: 'Live Monitoring' },
        layer: 'integration',
    },
    {
        pattern: /docker|aws|vercel|cloud|ci\/cd|node|python|typescript/i,
        hrLabel: { th: 'รองรับการขยายตัว', en: 'Scalable Stack' },
        layer: 'backend',
    },
]

const LAYER_LABELS: Record<TechTranslation['layer'], Record<Locale, string>> = {
    frontend: { th: 'หน้าบ้าน (UI)', en: 'Frontend' },
    backend: { th: 'ระบบ & ฐานข้อมูล', en: 'Backend & DB' },
    automation: { th: 'Automation', en: 'Automation' },
    integration: { th: 'API & แจ้งเตือน', en: 'API & Alerts' },
    ai: { th: 'AI', en: 'AI' },
}

const CATEGORY_HR_ROLE: Record<ProjectCategory, Record<Locale, string>> = {
    web_app: {
        th: 'พัฒนาเว็บแอปและระบบหลังบ้านครบวงจร',
        en: 'End-to-end web application & admin system',
    },
    dashboard: {
        th: 'รวมข้อมูล KPI และสถานะระบบแบบเรียลไทม์',
        en: 'Realtime KPI & system visibility dashboard',
    },
    ai_agent: {
        th: 'ผู้ช่วย AI ตอบคำถามและค้นข้อมูลธุรกิจอัตโนมัติ',
        en: 'AI assistant connected to live business data',
    },
    automation: {
        th: 'เชื่อมระบบอัตโนมัติ ลดงานซ้ำและข้อผิดพลาด',
        en: 'Automated workflow replacing manual steps',
    },
}

/**
 * Splits composite tags like "Order/Admin/Auth+Line+n8n" into clean tokens
 * for deeper matching while keeping readable labels.
 */
export function expandRawTechTags(project: Partial<Project>): string[] {
    const combined = [
        ...(project.tags || []),
        ...(project.linked_tech_items || []),
    ]

    const result: string[] = []
    const seen = new Set<string>()

    for (const raw of combined) {
        const trimmed = raw.trim()
        if (!trimmed) continue
        // Split very long compound tags like "Order/Admin/Auth+Line+n8n" cleanly
        const tokens =
            trimmed.length > 18 && /[+/]/.test(trimmed)
                ? trimmed.split(/[+/]/).map((t) => t.trim()).filter(Boolean)
                : [trimmed]

        for (const token of tokens) {
            const key = token.toLowerCase()
            if (!seen.has(key)) {
                seen.add(key)
                result.push(token)
            }
        }
    }

    return result
}

/**
 * Translates technical tags into plain-language business value chips for HR / Non-Tech readers.
 */
export function getBusinessValueChips(
    project: Partial<Project>,
    locale: Locale,
    maxChips = 3
): string[] {
    const tokens = expandRawTechTags(project)
    const haystack = [
        ...tokens,
        project.subtitle || '',
        project.subtitle_en || '',
    ].join(' ')

    const chips: string[] = []
    const seen = new Set<string>()

    for (const rule of TECH_TRANSLATIONS) {
        if (rule.pattern.test(haystack)) {
            const label = rule.hrLabel[locale]
            if (!seen.has(label)) {
                seen.add(label)
                chips.push(label)
            }
        }
        if (chips.length >= maxChips) break
    }

    if (chips.length === 0) {
        chips.push(
            locale === 'en' ? 'Production Business System' : 'ระบบใช้งานจริงในธุรกิจ'
        )
    }

    return chips
}

/**
 * Groups technical tags into structured architecture layers for IT / Tech Lead readers.
 */
export function getTechnicalArchitectureLayers(
    project: Partial<Project>,
    locale: Locale
): { layerLabel: string; items: string[] }[] {
    const tokens = expandRawTechTags(project)
    const grouped = new Map<TechTranslation['layer'], string[]>()

    for (const token of tokens) {
        const matched = TECH_TRANSLATIONS.find((rule) => rule.pattern.test(token))
        const layer: TechTranslation['layer'] = matched ? matched.layer : 'backend'
        const list = grouped.get(layer) || []
        list.push(token)
        grouped.set(layer, list)
    }

    const order: TechTranslation['layer'][] = [
        'frontend',
        'backend',
        'automation',
        'integration',
        'ai',
    ]

    return order
        .filter((layer) => (grouped.get(layer)?.length || 0) > 0)
        .map((layer) => ({
            layerLabel: LAYER_LABELS[layer][locale],
            items: grouped.get(layer) || [],
        }))
}

/**
 * Extracts crisp measurable impact highlights (prioritizing points with numbers/KPIs like 50%, 99.9%, 24/7).
 */
export function extractImpactHighlights(
    sections: ParsedDescriptionSection[],
    maxItems = 2
): string[] {
    const impactSection = sections.find((s) => s.def.key === 'impact')
    if (!impactSection || impactSection.cleanPoints.length === 0) return []

    // Prioritize items containing quantifiable numbers/percentages/multipliers
    const sorted = [...impactSection.cleanPoints].sort((a, b) => {
        const aHasNum = /\d+%|\d+x|24\/7|real-?time/i.test(a) ? 1 : 0
        const bHasNum = /\d+%|\d+x|24\/7|real-?time/i.test(b) ? 1 : 0
        return bHasNum - aHasNum
    })

    return sorted.slice(0, maxItems).map((point) =>
        point.length > 68 ? `${point.slice(0, 68).trim()}...` : point
    )
}

export function getHrRoleSummary(category: ProjectCategory, locale: Locale): string {
    return CATEGORY_HR_ROLE[category][locale]
}
