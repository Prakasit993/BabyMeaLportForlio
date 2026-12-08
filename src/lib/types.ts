export interface DownloadableDocument {
    id: string
    title: string
    title_en?: string
    file_url: string
    file_name: string
    file_size?: number
    category?: 'resume' | 'portfolio' | 'certificate' | 'other'
}

export interface Profile {
    id: string
    full_name: string
    full_name_en?: string
    headline: string
    headline_en?: string
    tagline: string
    tagline_en?: string
    introduction: string
    introduction_en?: string
    philosophy: string
    philosophy_en?: string
    avatar_url: string | null
    email: string | null
    social_links: {
        github?: string
        linkedin?: string
        line?: string
        phone?: string
        age?: string
        resume_url?: string
        resume_filename?: string
        documents?: DownloadableDocument[]
    } | null
    created_at: string
    updated_at: string
}

export type ProjectCategory = 'web_app' | 'dashboard' | 'ai_agent' | 'automation'

export interface Project {
    id: string
    title: string
    title_en?: string
    category?: ProjectCategory | null
    linked_tech_items?: string[] | null
    subtitle: string
    subtitle_en?: string
    description: string
    description_en?: string
    icon: string
    image_url?: string | null
    video_url?: string | null
    tags: string[]
    link_url: string | null
    sort_order: number
    created_at: string
    updated_at: string
}

export interface TechStack {
    id: string
    category: string
    category_en?: string
    icon: string
    items: string[]
    sort_order: number
    created_at: string
    updated_at: string
}

export type InquiryStatus = 'new' | 'read' | 'replied'

export interface Inquiry {
    id: string
    sender_name: string
    sender_email: string
    contact_channel?: string | null
    project_type: string
    message: string
    attachment_url?: string | null
    attachment_name?: string | null
    attachment_size?: number | null
    status: InquiryStatus
    created_at: string
}

export type EmploymentType = 'full_time' | 'contract' | 'freelance' | 'founder' | 'internship'

export interface WorkExperience {
    id: string
    company: string
    company_en?: string | null
    role: string
    role_en?: string | null
    employment_type: EmploymentType
    location?: string | null
    location_en?: string | null
    start_date: string // YYYY-MM-DD
    end_date?: string | null
    is_current: boolean
    summary?: string | null
    summary_en?: string | null
    highlights: string[]
    highlights_en?: string[] | null
    tech_used: string[]
    sort_order: number
    created_at: string
    updated_at: string
}

export interface EducationItem {
    id: string
    degree: string
    degree_en: string
    major: string
    major_en: string
    institution: string
    institution_en: string
    period: string
    period_en: string
}
