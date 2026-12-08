'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { logoutAction } from '@/lib/auth-actions'
import { useLanguage } from '@/lib/context/language-context'
import type { Profile, Project, TechStack, WorkExperience } from '@/lib/types'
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
    BoltIcon,
    BriefcaseIcon,
    ClockIcon,
    CloseIcon,
    CpuIcon,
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
}

type Tab = 'profile' | 'experience' | 'projects' | 'techstack' | 'inbox' | 'security' | 'activity'

export default function AdminDashboard({
    user,
    profile,
    experiences,
    projects,
    techStack,
}: AdminDashboardProps) {
    const { t, locale } = useLanguage()
    const [activeTab, setActiveTab] = useState<Tab>('profile')
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const router = useRouter()

    const tabs = useMemo(
        () => [
            {
                id: 'profile' as Tab,
                label: t('admin.tab.profile'),
                icon: <UserIcon className="w-5 h-5" />,
                description: t('admin.desc.profile'),
            },
            {
                id: 'experience' as Tab,
                label: t('admin.tab.experience'),
                icon: <BriefcaseIcon className="w-5 h-5" />,
                description: t('admin.desc.experience'),
            },
            {
                id: 'projects' as Tab,
                label: t('admin.tab.projects'),
                icon: <LayersIcon className="w-5 h-5" />,
                description: t('admin.desc.projects'),
            },
            {
                id: 'techstack' as Tab,
                label: t('admin.tab.techstack'),
                icon: <CpuIcon className="w-5 h-5" />,
                description: t('admin.desc.techstack'),
            },
            {
                id: 'inbox' as Tab,
                label: t('admin.tab.inbox'),
                icon: <InboxIcon className="w-5 h-5" />,
                description: t('admin.desc.inbox'),
            },
            {
                id: 'security' as Tab,
                label: t('admin.tab.security'),
                icon: <LockIcon className="w-5 h-5" />,
                description: t('admin.desc.security'),
            },
            {
                id: 'activity' as Tab,
                label: t('admin.tab.activity'),
                icon: <ClockIcon className="w-5 h-5" />,
                description: t('admin.desc.activity'),
            },
        ],
        [t]
    )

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

    const activeTabMeta = tabs.find((tab) => tab.id === activeTab)

    return (
        <div className="admin-container min-h-[100dvh]">
            {/* Mobile Header */}
            <header className="lg:hidden sticky top-0 z-40 bg-[#0b0e22]/95 backdrop-blur-xl border-b border-white/10">
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen((prev) => !prev)}
                        aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={sidebarOpen}
                        className="min-h-[42px] min-w-[42px] rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white cursor-pointer"
                    >
                        {sidebarOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
                    </button>

                    <div className="min-w-0 text-center">
                        <h1 className="text-base font-bold gradient-text truncate">{t('admin.title')}</h1>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                            {activeTabMeta?.label}
                        </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <LanguageSwitcher variant="inline" />
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t('admin.view_site')}
                            title={t('admin.view_site')}
                            className="min-h-[42px] min-w-[42px] rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-slate-200 hover:text-white"
                        >
                            <ArrowUpRightIcon className="w-5 h-5" />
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
                    className={`fixed lg:sticky top-0 left-0 z-50 lg:z-auto w-72 h-[100dvh] bg-[#0b0e22] border-r border-white/10 transform transition-transform duration-300 ease-in-out ${
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                    }`}
                >
                    <div className="flex flex-col h-full">
                        {/* Brand */}
                        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white shrink-0 shadow-lg">
                                    <BoltIcon className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                    <h1 className="font-bold text-white leading-tight truncate">
                                        {t('nav.portfolio')} Admin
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
                                className="lg:hidden min-h-[38px] min-w-[38px] rounded-lg bg-white/[0.06] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                            >
                                <CloseIcon className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Tabs */}
                        <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
                            {tabs.map((tab) => {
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
                                        className={`w-full min-h-[54px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all text-left cursor-pointer border ${
                                            isActive
                                                ? 'bg-indigo-500/15 border-indigo-400/35 text-white shadow-md shadow-indigo-500/10'
                                                : 'border-transparent hover:bg-white/[0.05] text-[var(--text-secondary)] hover:text-white'
                                        }`}
                                    >
                                        <span className={isActive ? 'text-indigo-300' : 'text-[var(--text-muted)]'}>
                                            {tab.icon}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-sm truncate">{tab.label}</p>
                                            <p className="text-[11px] text-[var(--text-muted)] truncate">
                                                {tab.description}
                                            </p>
                                        </div>
                                        {isActive && (
                                            <motion.span
                                                layoutId="admin-active-tab-bar"
                                                className="w-1 h-6 bg-[var(--accent-tertiary)] rounded-full shrink-0"
                                            />
                                        )}
                                    </button>
                                )
                            })}
                        </nav>

                        {/* Footer Actions */}
                        <div className="p-4 border-t border-white/10 space-y-2">
                            <a
                                href="/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[44px] flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 hover:border-indigo-400/40 text-slate-200 hover:text-white transition-all text-xs font-semibold"
                            >
                                <span>{t('admin.view_site')}</span>
                                <ArrowUpRightIcon className="w-4 h-4 ml-auto" />
                            </a>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="min-h-[44px] w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-300 hover:text-red-200 transition-all text-xs font-semibold cursor-pointer"
                            >
                                <LogOutIcon className="w-4 h-4" />
                                <span>{t('admin.logout')}</span>
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 min-w-0 min-h-[100dvh]">
                    {/* Desktop Header */}
                    <header className="hidden lg:flex items-center justify-between px-8 py-5 border-b border-white/10 bg-[#0b0e22]/75 backdrop-blur-xl sticky top-0 z-30">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-500/15 rounded-xl border border-indigo-400/25 text-indigo-300 flex items-center justify-center">
                                {activeTabMeta?.icon}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white leading-tight">
                                    {activeTabMeta?.label}
                                </h2>
                                <p className="text-xs text-[var(--text-muted)]">
                                    {activeTabMeta?.description}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-5">
                            <LanguageSwitcher variant="inline" />

                            <div className="h-8 w-px bg-white/10" aria-hidden="true" />

                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-white">
                                        {profile?.full_name || (locale === 'en' ? 'Administrator' : 'ผู้ดูแลระบบ')}
                                    </p>
                                    <p className="text-[11px] text-[var(--text-muted)]">{user.email}</p>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-sm font-bold text-white shadow-lg ring-2 ring-white/10">
                                    {profile?.full_name?.charAt(0)?.toUpperCase() || 'A'}
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* Content Area */}
                    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.22 }}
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
                            {activeTab === 'security' && <PasskeySettings />}
                            {activeTab === 'activity' && <AuditLog />}
                        </motion.div>
                    </div>
                </main>
            </div>
        </div>
    )
}
