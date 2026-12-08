import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminDashboard from '@/components/admin/AdminDashboard'
import { getAdminSession } from '@/lib/auth-actions'

export default async function AdminPage() {
    const session = await getAdminSession()

    if (!session) {
        redirect('/admin/login')
    }

    const supabase = await createClient()

    const [profileRes, experiencesRes, projectsRes, techStackRes] = await Promise.all([
        supabase.from('portfolio_profile').select('*').single(),
        supabase
            .from('portfolio_experiences')
            .select('*')
            .order('sort_order', { ascending: true })
            .order('start_date', { ascending: false }),
        supabase.from('portfolio_projects').select('*').order('sort_order'),
        supabase.from('portfolio_tech_stack').select('*').order('sort_order'),
    ])

    return (
        <AdminDashboard
            user={session}
            profile={profileRes.data}
            experiences={experiencesRes.error ? [] : (experiencesRes.data || [])}
            projects={projectsRes.data || []}
            techStack={techStackRes.data || []}
        />
    )
}
