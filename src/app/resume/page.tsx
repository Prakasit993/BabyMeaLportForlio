import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import ResumeView from '@/components/ResumeView'
import type { Profile, Project, TechStack, WorkExperience } from '@/lib/types'

export const metadata: Metadata = {
    title: 'Resume | System Engineer & Automation Architect',
    description: 'Printable A4 Resume and downloadable profile summary.',
}

async function getResumeData(): Promise<{
    profile: Profile | null
    experiences: WorkExperience[]
    projects: Project[]
    techStack: TechStack[]
}> {
    try {
        const supabase = await createClient()
        const [profileRes, experiencesRes, projectsRes, techStackRes] = await Promise.all([
            supabase.from('portfolio_profile').select('*').single(),
            supabase
                .from('portfolio_experiences')
                .select('*')
                .order('sort_order', { ascending: true })
                .order('start_date', { ascending: false }),
            supabase.from('portfolio_projects').select('*').order('sort_order', { ascending: true }),
            supabase.from('portfolio_tech_stack').select('*').order('sort_order', { ascending: true }),
        ])
        return {
            profile: profileRes.data ?? null,
            experiences: experiencesRes.error ? [] : (experiencesRes.data ?? []),
            projects: projectsRes.data ?? [],
            techStack: techStackRes.data ?? [],
        }
    } catch {
        return { profile: null, experiences: [], projects: [], techStack: [] }
    }
}

export default async function ResumePage() {
    const { profile, experiences, projects, techStack } = await getResumeData()
    return (
        <ResumeView
            profile={profile}
            experiences={experiences}
            projects={projects}
            techStack={techStack}
        />
    )
}
