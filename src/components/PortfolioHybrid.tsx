'use client'

import { motion, Variants } from 'framer-motion'
import { useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { useLanguage } from '@/lib/context/language-context'
import { PROJECT_CATEGORY_OPTIONS, getProjectCategoryMeta, resolveProjectCategory } from '@/lib/project-categories'
import type { Project, ProjectCategory } from '@/lib/types'

interface PortfolioHybridProps {
    projects: Project[]
}

type PortfolioFilter = 'all' | ProjectCategory

const defaultProjects: Project[] = [
    {
        id: '1',
        title: 'NYXEL',
        title_en: 'NYXEL',
        category: 'web_app',
        subtitle: 'Web Application · E-Commerce + Admin Panel',
        subtitle_en: 'Web Application · E-Commerce + Admin Panel',
        description: 'ปัญหา: ต้องการเว็บขายสินค้า IT ที่ดูน่าเชื่อถือ พร้อมระบบจัดการสินค้าและข้อมูลหลังบ้านให้ทีมอัปเดตได้เอง\n\nแก้ปัญหาด้วย: พัฒนา Web Application สำหรับแสดงสินค้า ข้อมูลการจัดส่ง โปรโมชัน FAQ และเชื่อมการจัดการคอนเทนต์ผ่านระบบหลังบ้าน\n\nวัดผลได้: อัปเดตหน้าเว็บและข้อมูลสินค้าได้จากหลังบ้าน · โครงสร้างพร้อมต่อยอดระบบสต็อกและ workflow เพิ่มได้ · ภาพลักษณ์แบรนด์ดูชัดเจนและขายของได้จริง',
        description_en: 'Problem: The business needed a trustworthy IT storefront with manageable product content and admin-ready workflows.\n\nSolution: Built a web application for catalog browsing, shipping details, promotions, FAQ, and backend-friendly content management.\n\nMeasurable Impact: Product and marketing content can be updated from the admin side · The structure is ready for stock and workflow extensions · The brand now has a more sales-ready web presence.',
        icon: '🛒',
        tags: ['Next.js', 'Supabase', 'Admin Panel', 'CMS', 'E-Commerce'],
        link_url: 'https://box.mybabymeal.com/',
        sort_order: 1,
        created_at: '',
        updated_at: ''
    },
    {
        id: '2',
        title: 'K2P Tire',
        title_en: 'K2P Tire',
        category: 'web_app',
        subtitle: 'Business Website · Content Management + Backend Ready',
        subtitle_en: 'Business Website · Content Management + Backend Ready',
        description: 'ปัญหา: ธุรกิจต้องการเว็บไซต์ที่ดูเป็นมืออาชีพ และสามารถจัดการข้อมูลบริการหรือคอนเทนต์ได้โดยไม่ต้องแก้โค้ดทุกครั้ง\n\nแก้ปัญหาด้วย: พัฒนาเว็บไซต์ธุรกิจพร้อมโครงสร้างหลังบ้านสำหรับแก้ไขข้อมูลหน้าเว็บและรองรับการขยายเป็นระบบ lead หรือ dashboard ในอนาคต\n\nวัดผลได้: ลดเวลาการอัปเดตเนื้อหา · จัดการข้อมูลได้ง่ายขึ้นจากฝั่งแอดมิน · โครงสร้างพร้อมต่อยอดเป็นระบบธุรกิจที่ซับซ้อนขึ้น',
        description_en: 'Problem: The business needed a professional website that could be updated without touching code for every content change.\n\nSolution: Built a business website with backend-ready content management and room to expand into lead or dashboard features later.\n\nMeasurable Impact: Faster content updates · Easier admin-side data management · A solid foundation for future business tooling.',
        icon: '🚗',
        tags: ['Business Website', 'Admin System', 'Supabase', 'Content Management'],
        link_url: 'https://www.k2ptire.com/',
        sort_order: 2,
        created_at: '',
        updated_at: ''
    },
    {
        id: '3',
        title: 'Realtime Operations Dashboard',
        title_en: 'Realtime Operations Dashboard',
        category: 'dashboard',
        subtitle: 'Dashboard · KPI Monitoring + Realtime Insight',
        subtitle_en: 'Dashboard · KPI Monitoring + Realtime Insight',
        description: 'ปัญหา: ข้อมูลอยู่หลายที่ ทำให้ผู้ใช้งานมองภาพรวมช้าและต้องคอยรวมข้อมูลด้วยมือก่อนตัดสินใจ\n\nแก้ปัญหาด้วย: สร้าง Dashboard ที่รวม KPI, สถานะระบบ และข้อมูลสำคัญแบบ realtime ไว้ในหน้าจอเดียว พร้อมมุมมองสำหรับทีมปฏิบัติการและผู้บริหาร\n\nวัดผลได้: มองเห็นภาพรวมเร็วขึ้น · ลดเวลารวมข้อมูลด้วยมือ · ตัดสินใจจากข้อมูลปัจจุบันได้ง่ายขึ้น',
        description_en: 'Problem: Critical business and system data lived in multiple places, slowing down visibility and decision-making.\n\nSolution: Built a realtime dashboard that centralizes KPIs, status signals, and operational views for both teams and stakeholders.\n\nMeasurable Impact: Faster visibility across operations · Less manual reporting effort · More confident decisions with current data.',
        icon: '📊',
        tags: ['Dashboard', 'Realtime', 'Monitoring', 'Analytics', 'API Integration'],
        link_url: null,
        sort_order: 3,
        created_at: '',
        updated_at: ''
    },
    {
        id: '4',
        title: 'AI Chat Agent',
        title_en: 'AI Chat Agent',
        category: 'ai_agent',
        subtitle: 'AI Agent · API-based Answering + Business Context',
        subtitle_en: 'AI Agent · API-based Answering + Business Context',
        description: 'ปัญหา: ทีมงานและผู้ใช้ต้องค้นข้อมูลจากหลายระบบก่อนตอบคำถาม ทำให้เสียเวลาและตอบได้ไม่สม่ำเสมอ\n\nแก้ปัญหาด้วย: พัฒนา AI Agent สำหรับแชตที่ดึงข้อมูลจาก API หรือฐานความรู้มาสรุปและตอบคำถามในบริบทธุรกิจแบบอัตโนมัติ\n\nวัดผลได้: ลดเวลาค้นหาข้อมูล · ตอบกลับได้สม่ำเสมอขึ้น · พร้อมต่อยอดใช้กับ support, sales หรือ internal assistant',
        description_en: 'Problem: Teams had to search across multiple systems before answering routine questions, slowing everything down.\n\nSolution: Built an AI chat agent that pulls business data from APIs or knowledge sources and returns context-aware answers automatically.\n\nMeasurable Impact: Faster information retrieval · More consistent answers · Ready to support customer service, sales, or internal teams.',
        icon: '🤖',
        tags: ['AI Agent', 'Chatbot', 'API', 'LLM', 'Knowledge Retrieval'],
        link_url: null,
        sort_order: 4,
        created_at: '',
        updated_at: ''
    },
    {
        id: '5',
        title: 'Business Workflow Automation',
        title_en: 'Business Workflow Automation',
        category: 'automation',
        subtitle: 'Automation · Integration + Backoffice Efficiency',
        subtitle_en: 'Automation · Integration + Backoffice Efficiency',
        description: 'ปัญหา: งานหลังบ้านหลายขั้นตอนยังทำด้วยมือ ทำให้เสียเวลา เกิดข้อมูลตกหล่น และต่อระบบกันยาก\n\nแก้ปัญหาด้วย: ออกแบบ workflow automation เชื่อมฟอร์ม ฐานข้อมูล การแจ้งเตือน และระบบภายในให้ทำงานต่อเนื่องแบบอัตโนมัติ\n\nวัดผลได้: ลดงานซ้ำซ้อน · ลดความผิดพลาดจากการคีย์ข้อมูล · เพิ่มความเร็วของทีมในงานประจำวัน',
        description_en: 'Problem: Backoffice work still depended on repetitive manual steps, causing delays and avoidable errors.\n\nSolution: Designed workflow automations that connect forms, databases, notifications, and internal systems into one flow.\n\nMeasurable Impact: Less repetitive work · Fewer data-entry mistakes · Faster day-to-day execution for the team.',
        icon: '⚙️',
        tags: ['Automation', 'Workflow', 'Integration', 'Backoffice', 'Notifications'],
        link_url: null,
        sort_order: 5,
        created_at: '',
        updated_at: ''
    }
]

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2
        }
    }
}

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const }
    }
}

export default function PortfolioHybrid({ projects }: PortfolioHybridProps) {
    const { locale, t } = useLanguage()
    const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({})
    const [activeCategory, setActiveCategory] = useState<PortfolioFilter>('all')

    const displayProjects = (projects.length > 0 ? projects : defaultProjects).map((project, index) => ({
        ...project,
        id: project.id || `project-${index + 1}`,
        tags: project.tags || [],
        category: resolveProjectCategory(project),
    }))

    const filteredProjects = activeCategory === 'all'
        ? displayProjects
        : displayProjects.filter(project => resolveProjectCategory(project) === activeCategory)

    const portfolioLabel = locale === 'en' ? 'Portfolio' : 'Portfolio'
    const portfolioTitle = locale === 'en'
        ? 'Project'
        : 'ผลงาน'

    const allFilterLabel = locale === 'en' ? 'All Work' : 'ทั้งหมด'

    const handleCardMouseMove = (event: MouseEvent<HTMLElement>) => {
        const card = event.currentTarget
        const rect = card.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top
        const centerX = rect.width / 2
        const centerY = rect.height / 2
        const rotateX = ((centerY - y) / centerY) * 5
        const rotateY = ((x - centerX) / centerX) * 5

        card.style.setProperty('--card-rotate-x', `${rotateX}deg`)
        card.style.setProperty('--card-rotate-y', `${rotateY}deg`)
        card.style.setProperty('--card-glow-x', `${(x / rect.width) * 100}%`)
        card.style.setProperty('--card-glow-y', `${(y / rect.height) * 100}%`)
    }

    const handleCardMouseLeave = (event: MouseEvent<HTMLElement>) => {
        const card = event.currentTarget
        card.style.setProperty('--card-rotate-x', '0deg')
        card.style.setProperty('--card-rotate-y', '0deg')
        card.style.setProperty('--card-glow-x', '50%')
        card.style.setProperty('--card-glow-y', '50%')
    }

    const toggleCardExpand = (projectId: string) => {
        setExpandedCards(prev => ({ ...prev, [projectId]: !prev[projectId] }))
    }

    const clampSummaryText = (value: string, maxChars = 140) => {
        const normalized = value.replace(/\s+/g, ' ').trim()
        if (normalized.length <= maxChars) return normalized
        return `${normalized.slice(0, maxChars).trim()}...`
    }

    return (
        <section className="py-32 relative overflow-hidden" id="portfolio">
            <div className="absolute top-1/2 left-0 w-64 h-64 bg-[var(--accent-secondary)]/10 blur-[120px] rounded-full -translate-x-1/2"></div>

            <div className="container relative z-10 px-4 sm:px-5 lg:px-6">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="section-header max-w-5xl mx-auto px-2 sm:px-4"
                >
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-40 h-40 bg-[var(--accent-primary)]/5 blur-[80px] rounded-full -z-10"></div>

                    <div className="section-label">
                        {portfolioLabel}
                    </div>

                    <h2 className="section-title !mb-6">
                        {portfolioTitle}
                    </h2>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.1 }}
                    className="portfolio-top-grid"
                >
                    {PROJECT_CATEGORY_OPTIONS.map((category) => {
                        const meta = getProjectCategoryMeta(category, locale)
                        const count = displayProjects.filter(project => resolveProjectCategory(project) === category).length

                        return (
                            <div key={category} className="glass-card portfolio-top-card group">
                                <div className="portfolio-top-card__inner">
                                    <div className="portfolio-top-card__shine"></div>
                                    <div className="portfolio-top-card__glow-primary"></div>
                                    <div className="portfolio-top-card__glow-secondary"></div>

                                    <div className="portfolio-top-card__header">
                                        <div className="portfolio-top-card__icon">
                                            {meta.icon}
                                        </div>
                                        <span className="portfolio-top-card__count">
                                            {count} {locale === 'en' ? 'items' : 'รายการ'}
                                        </span>
                                    </div>

                                    <div className="portfolio-top-card__body">
                                        <h3 className="portfolio-top-card__title">
                                            {meta.label}
                                        </h3>

                                        <p className={`portfolio-top-card__description ${locale === 'th' ? 'portfolio-top-card__description--thai' : ''}`}>
                                            {meta.description}
                                        </p>
                                    </div>

                                    <div className="portfolio-top-card__footer">
                                        <p className={`portfolio-top-card__footer-copy ${locale === 'th' ? 'portfolio-top-card__footer-copy--thai' : ''}`}>
                                            {meta.capability}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.15 }}
                    className="portfolio-filter-wrap"
                >
                    <div className="glass-card portfolio-filter-shell">
                        <div className="portfolio-filter-list">
                        <button
                            type="button"
                            onClick={() => setActiveCategory('all')}
                            className={`portfolio-filter-pill ${activeCategory === 'all' ? 'is-active' : ''}`}
                        >
                            {allFilterLabel}
                        </button>
                        {PROJECT_CATEGORY_OPTIONS.map((category) => {
                            const meta = getProjectCategoryMeta(category, locale)
                            return (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => setActiveCategory(category)}
                                    className={`portfolio-filter-pill ${activeCategory === category ? 'is-active' : ''}`}
                                >
                                    <span className="mr-2">{meta.icon}</span>
                                    {meta.label}
                                </button>
                            )
                        })}
                        </div>
                    </div>
                </motion.div>

                {filteredProjects.length === 0 ? (
                    <div className="glass-card max-w-3xl mx-auto p-8 text-center text-[var(--text-secondary)]">
                        {locale === 'en'
                            ? 'No projects in this category yet. Add more from the admin dashboard.'
                            : 'หมวดนี้ยังไม่มีโปรเจกต์ สามารถเพิ่มได้จากระบบหลังบ้าน'}
                    </div>
                ) : (
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="max-w-7xl mx-auto grid md:grid-cols-2 xl:grid-cols-3 gap-8 px-1 sm:px-2 lg:px-4"
                    >
                        {filteredProjects.map((project) => {
                            const projectCategory = resolveProjectCategory(project)
                            const categoryMeta = getProjectCategoryMeta(projectCategory, locale)
                            const CardWrapper = project.link_url ? motion.a : motion.article
                            const wrapperProps = project.link_url
                                ? {
                                    href: project.link_url,
                                    target: '_blank',
                                    rel: 'noopener noreferrer',
                                }
                                : {}
                            const isExpanded = Boolean(expandedCards[project.id])
                            const tagsToRender = isExpanded ? project.tags : project.tags.slice(0, 4)
                            const extraTagsCount = project.tags.length - tagsToRender.length

                            return (
                                <CardWrapper
                                    key={project.id}
                                    variants={itemVariants}
                                    {...wrapperProps}
                                    onMouseMove={handleCardMouseMove}
                                    onMouseLeave={handleCardMouseLeave}
                                    style={{
                                        '--card-rotate-x': '0deg',
                                        '--card-rotate-y': '0deg',
                                        '--card-glow-x': '50%',
                                        '--card-glow-y': '50%',
                                        transformStyle: 'preserve-3d',
                                        transform: 'perspective(1000px) rotateX(var(--card-rotate-x)) rotateY(var(--card-rotate-y))',
                                        transition: 'transform 220ms ease-out',
                                    } as CSSProperties}
                                    className="glass-card p-1 group flex flex-col h-full overflow-hidden no-underline relative"
                                >
                                    <div
                                        aria-hidden
                                        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                        style={{
                                            background: 'radial-gradient(420px circle at var(--card-glow-x) var(--card-glow-y), rgba(99,102,241,0.22), transparent 45%)'
                                        }}
                                    />
                                    <div className="p-8 md:p-10 flex flex-col h-full bg-[var(--bg-secondary)]/40 rounded-[19px] border border-white/5 group-hover:bg-transparent transition-colors duration-500 items-center text-center">
                                        <div className="relative mb-8 w-full aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 group-hover:border-[var(--accent-primary)]/30 transition-colors duration-500 bg-white/5">
                                            <div className="absolute inset-0 bg-[var(--accent-primary)]/5 blur-2xl rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

                                            {project.video_url ? (
                                                <video
                                                    src={project.video_url}
                                                    className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700"
                                                    autoPlay
                                                    muted
                                                    loop
                                                    playsInline
                                                />
                                            ) : project.image_url ? (
                                                <img
                                                    src={project.image_url}
                                                    alt={project.title}
                                                    className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-5xl group-hover:scale-125 transition-transform duration-500">
                                                    {project.icon}
                                                </div>
                                            )}

                                            <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-primary)]/75 backdrop-blur-md border border-white/10 text-[10px] font-bold tracking-[0.18em] uppercase text-white">
                                                <span>{categoryMeta.icon}</span>
                                                <span>{categoryMeta.label}</span>
                                            </div>
                                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                        </div>

                                        <div className="flex-grow w-full flex flex-col justify-start items-center">
                                            <h3 className="text-2xl md:text-3xl font-bold mb-4 group-hover:text-[var(--accent-primary)] transition-colors duration-300 antialiased tracking-tight text-center min-h-[72px] md:min-h-[84px] flex items-center justify-center">
                                                {locale === 'en' ? (project.title_en || project.title) : (project.title || project.title_en)}
                                            </h3>
                                            <p className="text-[var(--accent-tertiary)] text-[10px] md:text-xs font-bold tracking-[0.25em] uppercase mb-6 opacity-90 text-center min-h-[38px] flex items-center">
                                                {locale === 'en' ? (project.subtitle_en || project.subtitle) : (project.subtitle || project.subtitle_en)}
                                            </p>

                                            <div className={`w-full ${isExpanded ? 'mb-4' : 'mb-3 md:h-[290px]'} rounded-2xl border border-white/5 overflow-hidden divide-y divide-white/5`}>
                                                {(() => {
                                                    const raw = (locale === 'en'
                                                        ? (project.description_en || project.description)
                                                        : (project.description || project.description_en)) || ''

                                                    const sectionDefs = locale === 'en'
                                                        ? [
                                                            { pattern: /Problem\s*:/, step: '01', label: 'Problem', accent: 'from-purple-500/20 to-transparent', dot: 'bg-purple-500/30 text-purple-300 border-purple-500/30' },
                                                            { pattern: /Solution\s*:/, step: '02', label: 'Solution', accent: 'from-blue-500/20 to-transparent', dot: 'bg-blue-500/30 text-blue-300 border-blue-500/30' },
                                                            { pattern: /Measurable Impact\s*:/, step: '03', label: 'Impact', accent: 'from-emerald-500/20 to-transparent', dot: 'bg-emerald-500/30 text-emerald-300 border-emerald-500/30' },
                                                        ]
                                                        : [
                                                            { pattern: /ปัญหา\s*:/, step: '01', label: 'ปัญหา', accent: 'from-purple-500/20 to-transparent', dot: 'bg-purple-500/30 text-purple-300 border-purple-500/30' },
                                                            { pattern: /แก้ปัญหาด้วย\s*:/, step: '02', label: 'แนวทาง', accent: 'from-blue-500/20 to-transparent', dot: 'bg-blue-500/30 text-blue-300 border-blue-500/30' },
                                                            { pattern: /วัดผลได้\s*:/, step: '03', label: 'ผลลัพธ์', accent: 'from-emerald-500/20 to-transparent', dot: 'bg-emerald-500/30 text-emerald-300 border-emerald-500/30' },
                                                        ]

                                                    const splitRegex = new RegExp(`(${sectionDefs.map(s => s.pattern.source).join('|')})`, 'g')
                                                    const parts = raw.split(splitRegex).filter(part => part.trim())

                                                    const sections: { def: typeof sectionDefs[0]; body: string }[] = []
                                                    let index = 0
                                                    while (index < parts.length) {
                                                        const matched = sectionDefs.find(section => section.pattern.test(parts[index]))
                                                        if (matched) {
                                                            sections.push({ def: matched, body: (parts[index + 1] || '').trim() })
                                                            index += 2
                                                        } else {
                                                            index++
                                                        }
                                                    }

                                                    if (sections.length === 0) {
                                                        return (
                                                            <p className="text-[var(--text-secondary)] text-sm leading-relaxed text-left px-5 py-4">
                                                                {raw}
                                                            </p>
                                                        )
                                                    }

                                                    return sections.map((sec, idx) => {
                                                        const numberedItems = sec.body
                                                            .split(/(?=\d+\)\s|\d+\.\s)/)
                                                            .map(item => item.replace(/^\d+[\.\)]\s*/, '').trim())
                                                            .filter(Boolean)

                                                        const dotItems = sec.body
                                                            .split(' · ')
                                                            .map(item => item.trim())
                                                            .filter(Boolean)

                                                        const isList = numberedItems.length > 1
                                                        const isDot = !isList && dotItems.length > 1

                                                        if (!isExpanded) {
                                                            const compactText = isList
                                                                ? clampSummaryText(numberedItems.slice(0, 2).join(' • '), 145)
                                                                : isDot
                                                                    ? clampSummaryText(dotItems.slice(0, 2).join(' • '), 145)
                                                                    : clampSummaryText(sec.body, 145)

                                                            return (
                                                                <div
                                                                    key={idx}
                                                                    className={`flex items-start gap-4 px-4 py-3 md:px-5 md:py-3.5 bg-gradient-to-r ${sec.def.accent} min-h-[84px]`}
                                                                >
                                                                    <div className={`flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center text-[9px] font-bold ${sec.def.dot} mt-0.5`}>
                                                                        {sec.def.step}
                                                                    </div>
                                                                    <div className="flex-1 min-w-0 text-left">
                                                                        <p className="text-[10px] font-bold tracking-[0.18em] uppercase opacity-60 mb-1.5">
                                                                            {sec.def.label}
                                                                        </p>
                                                                        <p
                                                                            className="text-[var(--text-secondary)] text-xs md:text-sm leading-relaxed h-[36px] md:h-[42px] overflow-hidden"
                                                                            style={{
                                                                                display: '-webkit-box',
                                                                                WebkitLineClamp: 2,
                                                                                WebkitBoxOrient: 'vertical',
                                                                            }}
                                                                        >
                                                                            {compactText}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            )
                                                        }

                                                        const listItemsToRender = isExpanded ? numberedItems : numberedItems.slice(0, 2)
                                                        const dotItemsToRender = isExpanded ? dotItems : dotItems.slice(0, 2)
                                                        const plainTextBody = isExpanded || sec.body.length <= 160
                                                            ? sec.body
                                                            : `${sec.body.slice(0, 160).trim()}...`

                                                        return (
                                                            <div
                                                                key={idx}
                                                                className={`flex items-start gap-4 px-5 py-4 bg-gradient-to-r ${sec.def.accent}`}
                                                            >
                                                                <div className={`flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center text-[10px] font-bold ${sec.def.dot} mt-0.5`}>
                                                                    {sec.def.step}
                                                                </div>
                                                                <div className="flex-1 min-w-0 text-left">
                                                                    <p className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-60 mb-2">
                                                                        {sec.def.label}
                                                                    </p>

                                                                    {isList ? (
                                                                        <ul className="space-y-1.5">
                                                                            {listItemsToRender.map((item, itemIndex) => (
                                                                                <li key={itemIndex} className="flex items-start gap-2">
                                                                                    <span className={`flex-shrink-0 mt-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold border ${sec.def.dot}`}>
                                                                                        {itemIndex + 1}
                                                                                    </span>
                                                                                    <span className="text-[var(--text-secondary)] text-xs md:text-sm leading-relaxed group-hover:text-[var(--text-primary)] transition-colors">
                                                                                        {item}
                                                                                    </span>
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                    ) : isDot ? (
                                                                        <div className="flex flex-wrap gap-2">
                                                                            {dotItemsToRender.map((item, itemIndex) => (
                                                                                <span key={itemIndex} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] md:text-xs font-semibold border ${sec.def.dot} bg-white/5`}>
                                                                                    <span className="opacity-60">✓</span>
                                                                                    {item}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    ) : (
                                                                        <p className="text-[var(--text-secondary)] text-xs md:text-sm leading-relaxed group-hover:text-[var(--text-primary)] transition-colors">
                                                                            {plainTextBody}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )
                                                    })
                                                })()}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={(event) => {
                                                    event.preventDefault()
                                                    event.stopPropagation()
                                                    toggleCardExpand(project.id)
                                                }}
                                                className="text-xs font-semibold text-[var(--accent-tertiary)] hover:text-[var(--accent-primary)] transition-colors mb-8 underline underline-offset-4 min-h-[20px]"
                                            >
                                                {isExpanded ? (locale === 'en' ? 'Show summary' : 'ย่อเนื้อหา') : (locale === 'en' ? 'Read full details' : 'ดูรายละเอียดเต็ม')}
                                            </button>
                                        </div>

                                        <div className="mt-auto space-y-6 w-full">
                                            <div className="flex flex-wrap gap-2 justify-center min-h-[60px] md:min-h-[66px] content-start">
                                                {tagsToRender.map((tag) => (
                                                    <span key={tag} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] md:text-xs font-semibold text-[var(--text-secondary)] group-hover:border-[var(--accent-primary)]/30 group-hover:text-[var(--text-primary)] transition-all">
                                                        {tag}
                                                    </span>
                                                ))}
                                                {!isExpanded && extraTagsCount > 0 && (
                                                    <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] md:text-xs font-semibold text-[var(--text-muted)]">
                                                        +{extraTagsCount}
                                                    </span>
                                                )}
                                            </div>

                                            {project.link_url && (
                                                <div className="inline-flex items-center gap-3 text-sm font-bold text-[var(--accent-primary)] group-hover:text-[var(--accent-secondary)] transition-colors group/link pt-2 justify-center">
                                                    {t('portfolio.view_details')}
                                                    <svg className="w-5 h-5 translate-x-0 group-hover/link:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardWrapper>
                            )
                        })}
                    </motion.div>
                )}
            </div>
        </section>
    )
}
