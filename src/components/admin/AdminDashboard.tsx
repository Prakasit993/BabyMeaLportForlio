'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { logoutAction } from '@/lib/auth-actions'
import { useLanguage } from '@/lib/context/language-context'
import type { Profile, Project, TechStack, WorkExperience } from '@/lib/types'
import BrandLogo from '@/components/BrandLogo'
import ProfileForm from './ProfileForm'
import ExperienceForm from './ExperienceForm'
import ProjectsForm from './ProjectsForm'
import TechStackForm from './TechStackForm'
import PasskeySettings from './PasskeySettings'
import AuditLog from './AuditLog'
import InquiriesInbox from './InquiriesInbox'
import LanguageSwitcher from '../LanguageSwitcher'
import {
    ArrowUpRightIcon,
    BriefcaseIcon,
    ClockIcon,
    CloseIcon,
    CpuIcon,
    FileTextIcon,
    InboxIcon,
    LayersIcon,
    LockIcon,
    LogOutIcon,
    MenuIcon,
    UserIcon,
} from '@/components/Icons'

interface AdminDashboardProps {
    user: { email: string }
    profile: Profile | null
    experiences: WorkExperience[]
    projects: Project[]
    techStack: TechStack[]
    isStrictLockEnabled?: boolean
}

type Tab = 'profile' | 'experience' | 'projects' | 'techstack' | 'inbox' | 'security' | 'activity'

export default function AdminDashboard({
    user,
    profile,
    experiences,
    projects,
    techStack,
    isStrictLockEnabled = false,
}: AdminDashboardProps) {
    const { t, locale } = useLanguage()
    const [activeTab, setActiveTab] = useState<Tab>('profile')
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const router = useRouter()

    const navGroups = useMemo(
        () => [
            {
                id: 'content',
                label: locale === 'en' ? 'Content' : 'เนื้อหา',
                items: [
                    {
                        id: 'profile' as Tab,
                        label: t('admin.tab.profile'),
                        icon: <UserIcon className="w-[18px] h-[18px]" />,
                    },
                    {
                        id: 'experience' as Tab,
                        label: t('admin.tab.experience'),
                        icon: <BriefcaseIcon className="w-[18px] h-[18px]" />,
                        count: experiences.length,
                    },
                    {
                        id: 'projects' as Tab,
                        label: t('admin.tab.projects'),
                        icon: <LayersIcon className="w-[18px] h-[18px]" />,
                        count: projects.length,
                    },
                    {
                        id: 'techstack' as Tab,
                        label: t('admin.tab.techstack'),
                        icon: <CpuIcon className="w-[18px] h-[18px]" />,
                        count: techStack.length,
                    },
                ],
            },
            {
                id: 'system',
                label: locale === 'en' ? 'System' : 'ระบบ',
                items: [
                    {
                        id: 'inbox' as Tab,
                        label: t('admin.tab.inbox'),
                        icon: <InboxIcon className="w-[18px] h-[18px]" />,
                    },
                    {
                        id: 'security' as Tab,
                        label: t('admin.tab.security'),
                        icon: <LockIcon className="w-[18px] h-[18px]" />,
                    },
                    {
                        id: 'activity' as Tab,
                        label: t('admin.tab.activity'),
                        icon: <ClockIcon className="w-[18px] h-[18px]" />,
                    },
                ],
            },
        ],
        [t, locale, experiences.length, projects.length, techStack.length]
    )

    const allTabs = useMemo(() => navGroups.flatMap((g) => g.items), [navGroups])

    useEffect(() => {
        if (!sidebarOpen) return
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setSidebarOpen(false)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [sidebarOpen])

    async function handleLogout() {
        await logoutAction()
        router.push('/admin/login')
        router.refresh()
    }

    const activeTabMeta = allTabs.find((tab) => tab.id === activeTab)
    const displayAdminName =
        (locale === 'en' ? profile?.full_name_en : profile?.full_name) ||
        profile?.full_name ||
        (locale === 'en' ? 'Admin' : 'ผู้ดูแล')

    return (
        <div className="admin-container min-h-[100dvh]">
            {/* Mobile Header */}
            <header className="lg:hidden sticky top-0 z-40 bg-[#0a0d20]/95 backdrop-blur-xl border-b border-white/10">
                <div className="flex items-center justify-between gap-2 px-4 py-2.5">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen((prev) => !prev)}
                        aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={sidebarOpen}
                        className="min-h-[40px] min-w-[40px] rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white cursor-pointer"
                    >
                        {sidebarOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
                    </button>

                    <h1 className="text-sm font-bold text-white truncate">{activeTabMeta?.label}</h1>

                    <div className="flex items-center gap-1.5">
                        <LanguageSwitcher variant="inline" />
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t('admin.view_site')}
                            title={t('admin.view_site')}
                            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-slate-200 hover:text-white"
                        >
                            <ArrowUpRightIcon className="w-4 h-4" />
                        </a>
                    </div>
                </div>
            </header>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-40"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}

            <div className="flex">
                {/* Sidebar */}
                <aside
                    aria-label="Admin sidebar navigation"
                    className={`fixed lg:sticky top-0 left-0 z-50 lg:z-auto w-64 h-[100dvh] bg-[#0a0d20]/95 backdrop-blur-xl border-r border-white/10 transform transition-transform duration-300 ease-in-out ${
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                    }`}
                >
                    <div className="flex flex-col h-full">
                        {/* Brand */}
                        <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <BrandLogo className="w-9 h-9 shrink-0" />
                                <div className="min-w-0">
                                    <h1 className="font-bold text-sm text-white leading-tight truncate">
                                        {t('admin.title')}
                                    </h1>
                                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                                        {user.email}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSidebarOpen(false)}
                                aria-label="Close sidebar"
                                className="lg:hidden min-h-[36px] min-w-[36px] rounded-lg bg-white/[0.06] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                            >
                                <CloseIcon className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Grouped Navigation */}
                        <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
                            {navGroups.map((group) => (
                                <div key={group.id} className="space-y-1">
                                    <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                                        {group.label}
                                    </p>
                                    {group.items.map((tab) => {
                                        const isActive = activeTab === tab.id
                                        return (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                onClick={() => {
                                                    setActiveTab(tab.id)
                                                    setSidebarOpen(false)
                                                }}
                                                aria-current={isActive ? 'page' : undefined}
                                                className={`relative w-full min-h-[42px] flex items-center gap-3 px-3 py-2 rounded-xl transition-all text-left cursor-pointer border ${
                                                    isActive
                                                        ? 'bg-indigo-500/15 border-indigo-400/35 text-white shadow-sm shadow-indigo-500/10'
                                                        : 'border-transparent hover:bg-white/[0.05] text-[var(--text-secondary)] hover:text-white'
                                                }`}
                                            >
                                                <span className={isActive ? 'text-indigo-300' : 'text-[var(--text-muted)]'}>
                                                    {tab.icon}
                                                </span>
                                                <span className="font-semibold text-sm truncate flex-1">
                                                    {tab.label}
                                                </span>
                                                {'count' in tab && typeof tab.count === 'number' && (
                                                    <span
                                                        className={`px-1.5 py-0.5 rounded-md text-[11px] font-semibold tabular-nums ${
                                                            isActive
                                                                ? 'bg-indigo-400/25 text-indigo-100'
                                                                : 'bg-white/[0.06] text-[var(--text-muted)]'
                                                        }`}
                                                    >
                                                        {tab.count}
                                                    </span>
                                                )}
                                                {isActive && (
                                                    <motion.span
                                                        layoutId="admin-active-tab-bar"
                                                        className="w-1 h-5 bg-[var(--accent-tertiary)] rounded-full shrink-0"
                                                    />
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            ))}
                        </nav>

                        {/* Footer Actions */}
                        <div className="p-3 border-t border-white/10 space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                                <a
                                    href="/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="min-h-[38px] flex items-center justify-center gap-1.5 px-3 rounded-xl bg-white/[0.05] border border-white/10 hover:border-indigo-400/40 text-slate-200 hover:text-white transition-all text-xs font-semibold"
                                >
                                    <span>{t('admin.view_site')}</span>
                                    <ArrowUpRightIcon className="w-3.5 h-3.5" />
                                </a>
                                <a
                                    href="/resume"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="min-h-[38px] flex items-center justify-center gap-1.5 px-3 rounded-xl bg-white/[0.05] border border-white/10 hover:border-cyan-400/40 text-slate-200 hover:text-white transition-all text-xs font-semibold"
                                >
                                    <FileTextIcon className="w-3.5 h-3.5" />
                                    <span>CV</span>
                                </a>
                            </div>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="min-h-[38px] w-full flex items-center justify-center gap-2 px-3 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-300 hover:text-red-200 transition-all text-xs font-semibold cursor-pointer"
                            >
                                <LogOutIcon className="w-3.5 h-3.5" />
                                <span>{t('admin.logout')}</span>
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 min-w-0 min-h-[100dvh]">
                    {/* Desktop Header */}
                    <header className="hidden lg:flex items-center justify-between px-6 py-3.5 border-b border-white/10 bg-[#0a0d20]/75 backdrop-blur-xl sticky top-0 z-30">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-indigo-500/15 rounded-xl border border-indigo-400/25 text-indigo-300 flex items-center justify-center">
                                {activeTabMeta?.icon}
                            </div>
                            <h2 className="text-lg font-bold text-white leading-tight">
                                {activeTabMeta?.label}
                            </h2>
                        </div>

                        <div className="flex items-center gap-3">
                            <a
                                href="/resume"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[34px] px-3 rounded-lg bg-white/[0.05] border border-white/10 hover:border-cyan-400/40 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5 transition-colors"
                            >
                                <FileTextIcon className="w-3.5 h-3.5 text-cyan-300" />
                                <span>CV</span>
                            </a>

                            <LanguageSwitcher variant="inline" />

                            <div className="h-6 w-px bg-white/10" aria-hidden="true" />

                            <div className="flex items-center gap-2.5">
                                <span className="text-xs font-semibold text-slate-200">
                                    {displayAdminName}
                                </span>
                                {profile?.avatar_url ? (
                                    <div className="relative w-8 h-8 rounded-full overflow-hidden ring-2 ring-white/15 shrink-0">
                                        <Image
                                            src={profile.avatar_url}
                                            alt={displayAdminName}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-xs font-bold text-white ring-2 ring-white/10">
                                        {displayAdminName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Content Area */}
                    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            className="admin-card"
                        >
                            {activeTab === 'profile' && <ProfileForm profile={profile} userEmail={user.email} />}
                            {activeTab === 'experience' && (
                                <ExperienceForm experiences={experiences} userEmail={user.email} />
                            )}
                            {activeTab === 'projects' && (
                                <ProjectsForm projects={projects} techStack={techStack} userEmail={user.email} />
                            )}
                            {activeTab === 'techstack' && (
                                <TechStackForm techStack={techStack} userEmail={user.email} />
                            )}
                            {activeTab === 'inbox' && <InquiriesInbox />}
                            {activeTab === 'security' && (
                                <PasskeySettings
                                    userEmail={user.email}
                                    isStrictLockEnabled={isStrictLockEnabled}
                                />
                            )}
                            {activeTab === 'activity' && <AuditLog />}
                        </motion.div>
                    </div>
                </main>
            </div>
        </div>
    )
}
