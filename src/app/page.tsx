import { createClient } from '@/lib/supabase/server'
import Hero from '@/components/Hero'
import Introduction from '@/components/Introduction'
import WorkExperience from '@/components/WorkExperience'
import MarketingDataPipeline from '@/components/MarketingDataPipeline'
import PortfolioHybrid from '@/components/PortfolioHybrid'
import TechStack from '@/components/TechStack'
import ContactSection from '@/components/ContactSection'
import Footer from '@/components/Footer'
import TopNav from '@/components/TopNav'
import ScrollProgress from '@/components/ScrollProgress'
import ImpactCounters from '@/components/ImpactCounters'
import { formatLineUrl } from '@/lib/format'
import type {
    Profile,
    Project,
    TechStack as TechStackType,
    WorkExperience as WorkExperienceType,
} from '@/lib/types'

interface HomePageData {
    profile: Profile | null
    experiences: WorkExperienceType[]
    projects: Project[]
    techStack: TechStackType[]
}

async function getHomePageData(): Promise<HomePageData> {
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

export default async function HomePage() {
    const { profile, experiences, projects, techStack } = await getHomePageData()

    const sameAs = [
        profile?.social_links?.github,
        profile?.social_links?.linkedin,
        formatLineUrl(profile?.social_links?.line),
    ].filter((url): url is string => Boolean(url && url.startsWith('http')))

    const personJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: profile?.full_name || profile?.full_name_en || 'Business Solution Architect',
        jobTitle: profile?.headline_en || profile?.headline || 'System Engineer / Automation Engineer',
        email: profile?.email || undefined,
        sameAs,
    }

    return (
        <>
            <ScrollProgress />
            <TopNav />
            <main id="main-content">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
                />
                <Hero profile={profile} />
                <ImpactCounters />
                <Introduction profile={profile} />
                <WorkExperience experiences={experiences} />
                <MarketingDataPipeline />
                <PortfolioHybrid projects={projects} />
                <TechStack techStack={techStack} projects={projects} />
                <ContactSection profile={profile} />
            </main>
            <Footer profile={profile} />
        </>
    )
}
