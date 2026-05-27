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
            th: 'เว็บธุรกิจและระบบที่มีหลังบ้านสำหรับจัดการข้อมูลได้จริง',
            en: 'Business-facing applications with maintainable admin workflows.',
        },
        capability: {
            th: 'Frontend + backend + admin panel สำหรับงานที่ใช้งานจริง',
            en: 'Frontend, backend, and admin flows for real production use.',
        },
    },
    dashboard: {
        icon: '📊',
        label: {
            th: 'Dashboard',
            en: 'Dashboard',
        },
        description: {
            th: 'หน้าดูข้อมูล KPI, monitoring และข้อมูล realtime เพื่อช่วยตัดสินใจ',
            en: 'Realtime KPI, monitoring, and decision-support dashboards.',
        },
        capability: {
            th: 'รวมข้อมูลหลายแหล่งให้อ่านง่ายและติดตามสถานะได้เร็วขึ้น',
            en: 'A unified view across data sources for faster operational visibility.',
        },
    },
    ai_agent: {
        icon: '🤖',
        label: {
            th: 'AI Agent',
            en: 'AI Agent',
        },
        description: {
            th: 'ระบบแชตและผู้ช่วยอัจฉริยะที่ดึงข้อมูลจาก API หรือฐานความรู้มาตอบ',
            en: 'Chat and assistant experiences powered by APIs and knowledge sources.',
        },
        capability: {
            th: 'เชื่อม LLM, API และข้อมูลธุรกิจเพื่อช่วยตอบคำถามและทำงานแทนคน',
            en: 'Connect LLMs, APIs, and business data to answer and assist automatically.',
        },
    },
    automation: {
        icon: '⚙️',
        label: {
            th: 'Automation',
            en: 'Automation',
        },
        description: {
            th: 'workflow automation สำหรับลดงานซ้ำซ้อนและเชื่อมระบบหลังบ้านเข้าหากัน',
            en: 'Workflow automation that connects systems and removes manual steps.',
        },
        capability: {
            th: 'เชื่อมฟอร์ม ข้อมูล และการแจ้งเตือนให้ทำงานต่อเนื่องแบบอัตโนมัติ',
            en: 'Link forms, data, and notifications into reliable automated flows.',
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
        /ai|agent|chat|assistant|llm|copilot|knowledge|rag|api/.test(combined)
        && /chat|agent|assistant|llm|knowledge|rag/.test(combined)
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
