import type { Project, ProjectCategory } from '@/lib/types'

type Locale = 'th' | 'en'

type CategoryMeta = {
    icon: string
    label: Record<Locale, string>
    description: Record<Locale, string>
    capability: Record<Locale, string>
}

const PROJECT_CATEGORY_META: Record<ProjectCategory, CategoryMeta> = {
    web_app: {
        icon: '🌐',
        label: {
            th: 'Web App',
            en: 'Web App',
        },
        description: {
            th: 'เว็บธุรกิจพร้อมระบบหลังบ้านจัดการข้อมูลได้เอง',
            en: 'Business web apps with self-managed admin panels.',
        },
        capability: {
            th: 'หน้าเว็บ · หลังบ้าน · ขยายต่อได้',
            en: 'Frontend · Backend · Admin',
        },
    },
    dashboard: {
        icon: '📊',
        label: {
            th: 'Dashboard',
            en: 'Dashboard',
        },
        description: {
            th: 'หน้าจอสรุป KPI และสถานะระบบแบบเรียลไทม์',
            en: 'Realtime KPI and system monitoring dashboards.',
        },
        capability: {
            th: 'รวมข้อมูล · มอนิเตอร์ · ตัดสินใจไว',
            en: 'KPIs · Live Status · Insights',
        },
    },
    ai_agent: {
        icon: '🤖',
        label: {
            th: 'AI Agent',
            en: 'AI Agent',
        },
        description: {
            th: 'ผู้ช่วยแชต AI ดึงข้อมูลธุรกิจมาตอบอัตโนมัติ',
            en: 'AI assistants connected to APIs and business knowledge.',
        },
        capability: {
            th: 'แชต AI · เชื่อม API · ตอบแม่นยำ',
            en: 'LLM · Knowledge · Auto-Reply',
        },
    },
    automation: {
        icon: '⚙️',
        label: {
            th: 'Automation',
            en: 'Automation',
        },
        description: {
            th: 'เชื่อมระบบและแจ้งเตือนอัตโนมัติ ลดงานซ้ำซ้อน',
            en: 'Automated workflows eliminating repetitive manual tasks.',
        },
        capability: {
            th: 'เชื่อมระบบ · แจ้งเตือน · ลดงานมือ',
            en: 'Sync · Alerts · Zero Manual Work',
        },
    },
}

export const PROJECT_CATEGORY_OPTIONS: ProjectCategory[] = ['web_app', 'dashboard', 'ai_agent', 'automation']

export function isProjectCategory(value: string | null | undefined): value is ProjectCategory {
    return PROJECT_CATEGORY_OPTIONS.includes(value as ProjectCategory)
}

export function getProjectCategoryMeta(category: ProjectCategory, locale: Locale) {
    const meta = PROJECT_CATEGORY_META[category]

    return {
        id: category,
        icon: meta.icon,
        label: meta.label[locale],
        description: meta.description[locale],
        capability: meta.capability[locale],
    }
}

export function inferProjectCategory(project: Partial<Project>): ProjectCategory {
    const combined = [
        project.title,
        project.title_en,
        project.subtitle,
        project.subtitle_en,
        project.description,
        project.description_en,
        ...(project.tags || []),
    ]
        .join(' ')
        .toLowerCase()

    if (
        /ai|agent|chat|assistant|llm|copilot|knowledge|rag|api/.test(combined) &&
        /chat|agent|assistant|llm|knowledge|rag/.test(combined)
    ) {
        return 'ai_agent'
    }

    if (/dashboard|realtime|real-time|monitor|monitoring|kpi|analytics|uptime|incident/.test(combined)) {
        return 'dashboard'
    }

    if (/automation|workflow|integration|sync|notification|webhook|backoffice|back office/.test(combined)) {
        return 'automation'
    }

    return 'web_app'
}

export function resolveProjectCategory(project: Partial<Project>): ProjectCategory {
    const category = project.category
    if (isProjectCategory(category ?? undefined)) {
        return category as ProjectCategory
    }
    return inferProjectCategory(project)
}
