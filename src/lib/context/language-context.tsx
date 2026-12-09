'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export type Locale = 'th' | 'en'

interface LanguageContextType {
    locale: Locale
    setLocale: (locale: Locale) => void
    t: (key: string) => string
}

const dictionary: Record<Locale, Record<string, string>> = {
    th: {
        'a11y.skip_to_content': 'ข้ามไปยังเนื้อหาหลัก',
        'nav.home': 'หน้าแรก',
        'nav.about': 'เกี่ยวกับ',
        'nav.experience': 'ประสบการณ์',
        'nav.portfolio': 'ผลงาน',
        'nav.tech': 'เทคโนโลยี',
        'nav.contact': 'ติดต่อ',
        'hero.available': 'พร้อมรับงานโปรเจกต์',
        'hero.scroll': 'เลื่อนลง',
        'hero.view_work': 'ดูผลงาน',
        'hero.contact': 'ติดต่อผม',
        'hero.download_resume': 'ดาวน์โหลด Resume',
        'hero.view_resume': 'ดู Resume (A4)',
        'admin.tab.inbox': 'กล่องข้อความ',
        'admin.desc.inbox': 'ข้อความและไฟล์ที่ผู้ติดต่อส่งเข้ามา',
        'about.title': 'ประวัติย่อ',
        'about.label': 'About Me',
        'experience.label': 'Experience',
        'experience.title': 'ประสบการณ์การทำงาน',
        'experience.description': 'จากสายธุรกิจธนาคารสู่ IT Operations, เว็บไซต์ และระบบข้อมูลการตลาด',
        'pipeline.label': 'Featured Architecture',
        'pipeline.title': 'สถาปัตยกรรม Data Center การตลาด (n8n · Supabase · MCP)',
        'pipeline.description': 'เปลี่ยนงานคีย์รายงาน Excel รายวัน ให้เป็นระบบกลางอัตโนมัติส่งเข้า LINE ทุกเช้า และให้ผู้บริหารวิเคราะห์ผ่าน MCP ได้ทันที',
        'portfolio.label': 'Portfolio',
        'portfolio.title': 'ผลงานที่โดดเด่น',
        'portfolio.description': 'ระบบที่พัฒนาและใช้งานจริง ตั้งแต่เว็บแอป แดชบอร์ด ไปจนถึง AI และ Automation',
        'portfolio.view_details': 'เข้าชมผลงาน',
        'tech.title': 'เครื่องมือที่ใช้งาน',
        'tech.description': 'คลิกแต่ละเทคโนโลยีเพื่อดูผลงานที่เกี่ยวข้อง',
        'contact.label': 'Contact & Files',
        'contact.title': 'ติดต่อ & ดาวน์โหลดเอกสาร',
        'contact.description': 'ส่งบรีฟงาน แนบไฟล์ หรือดาวน์โหลด Resume ได้ทันที',
        'footer.rights': 'สงวนลิขสิทธิ์',
        'footer.built_with': 'พัฒนาด้วย Next.js · Supabase · Tailwind',
        'footer.contact': 'ช่องทางการติดต่อ',
        'footer.menu': 'เมนูลัด',
        'footer.headline': 'มาสร้างสรรค์ระบบที่ช่วยธุรกิจเติบโตไปด้วยกัน',
        'footer.back_to_top': 'กลับด้านบน',
        'admin.title': 'Admin',
        'admin.view_site': 'ดูเว็บ',
        'admin.logout': 'ออกจากระบบ',
        'admin.tab.profile': 'โปรไฟล์',
        'admin.tab.experience': 'ประสบการณ์',
        'admin.tab.projects': 'ผลงาน',
        'admin.tab.techstack': 'เทคโนโลยี',
        'admin.tab.security': 'ความปลอดภัย',
        'admin.tab.activity': 'ประวัติ',
        'admin.desc.profile': 'จัดการข้อมูลส่วนตัว',
        'admin.desc.experience': 'จัดการประวัติการทำงาน',
        'admin.desc.projects': 'จัดการรายการผลงาน',
        'admin.desc.techstack': 'จัดการทักษะและเครื่องมือ',
        'admin.desc.security': 'ตั้งค่าการเข้าถึง',
        'admin.desc.activity': 'บันทึกการเปลี่ยนแปลง',
        'admin.profile.title': 'แก้ไขข้อมูลส่วนตัว',
        'admin.experience.title': 'จัดการประสบการณ์การทำงาน',
        'admin.projects.title': 'จัดการผลงาน',
        'admin.tech.title': 'จัดการ Tech Stack',
        'admin.save': 'บันทึก',
        'admin.save_all': 'บันทึกทั้งหมด',
        'admin.add_experience': 'เพิ่มประสบการณ์',
        'admin.add_project': 'เพิ่มโปรเจกต์',
        'admin.add_category': 'เพิ่มหมวด',
        'admin.loading': 'กำลังบันทึก...',
        'admin.success': 'บันทึกแล้ว',
        'admin.error': 'เกิดข้อผิดพลาด',
        'admin.lang.thai': 'ภาษาไทย',
        'admin.lang.english': 'ภาษาอังกฤษ',
        'admin.content.thai': 'เนื้อหาภาษาไทย',
        'admin.content.english': 'เนื้อหาภาษาอังกฤษ',
    },
    en: {
        'a11y.skip_to_content': 'Skip to main content',
        'nav.home': 'Home',
        'nav.about': 'About',
        'nav.experience': 'Experience',
        'nav.portfolio': 'Portfolio',
        'nav.tech': 'Tech Stack',
        'nav.contact': 'Contact',
        'hero.available': 'Available for Projects',
        'hero.scroll': 'Scroll Down',
        'hero.view_work': 'View Work',
        'hero.contact': 'Contact',
        'hero.download_resume': 'Download Resume',
        'hero.view_resume': 'Resume (A4)',
        'admin.tab.inbox': 'Inbox',
        'admin.desc.inbox': 'Visitor messages and uploaded briefs',
        'about.title': 'About Me',
        'about.label': 'Introduction',
        'experience.label': 'Experience',
        'experience.title': 'Work Experience',
        'experience.description': 'From banking operations to IT infrastructure, web systems, and AI marketing data.',
        'pipeline.label': 'Featured Architecture',
        'pipeline.title': 'Marketing Data Center Architecture (n8n · Supabase · MCP)',
        'pipeline.description': 'Replacing daily manual Excel reporting with n8n automation, a Supabase Data Center, daily LINE briefings, and executive MCP analytics.',
        'portfolio.label': 'Portfolio',
        'portfolio.title': 'Featured Projects',
        'portfolio.description': 'Production web apps, realtime dashboards, AI agents, and workflow automation.',
        'portfolio.view_details': 'Visit Project',
        'tech.title': 'Core Tech Stack',
        'tech.description': 'Click any technology to see related projects.',
        'contact.label': 'Contact & Files',
        'contact.title': 'Contact & Downloads',
        'contact.description': 'Send a project brief with files, or download my Resume directly.',
        'footer.rights': 'All rights reserved.',
        'footer.built_with': 'Built with Next.js · Supabase · Tailwind',
        'footer.contact': 'Contact',
        'footer.menu': 'Quick Links',
        'footer.headline': "Let's Build Systems That Scale Your Business",
        'footer.back_to_top': 'Back to Top',
        'admin.title': 'Admin',
        'admin.view_site': 'View Site',
        'admin.logout': 'Logout',
        'admin.tab.profile': 'Profile',
        'admin.tab.experience': 'Experience',
        'admin.tab.projects': 'Projects',
        'admin.tab.techstack': 'Tech Stack',
        'admin.tab.security': 'Security',
        'admin.tab.activity': 'Activity',
        'admin.desc.profile': 'Manage your personal info',
        'admin.desc.experience': 'Manage work history & roles',
        'admin.desc.projects': 'Manage your portfolio works',
        'admin.desc.techstack': 'Manage your tools and skills',
        'admin.desc.security': 'Configure access settings',
        'admin.desc.activity': 'Audit log and change history',
        'admin.profile.title': 'Edit Profile',
        'admin.experience.title': 'Manage Work Experience',
        'admin.projects.title': 'Manage Projects',
        'admin.tech.title': 'Manage Tech Stack',
        'admin.save': 'Save',
        'admin.save_all': 'Save All',
        'admin.add_experience': 'Add Role',
        'admin.add_project': 'Add Project',
        'admin.add_category': 'Add Group',
        'admin.loading': 'Saving...',
        'admin.success': 'Saved',
        'admin.error': 'Error',
        'admin.lang.thai': 'Thai',
        'admin.lang.english': 'English',
        'admin.content.thai': 'Thai Content',
        'admin.content.english': 'English Content',
    },
}

const STORAGE_KEY = 'portfolio_locale'
const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>('th')

    useEffect(() => {
        try {
            const savedLocale = window.localStorage.getItem(STORAGE_KEY)
            if (savedLocale === 'th' || savedLocale === 'en') {
                setLocaleState(savedLocale)
            } else {
                window.localStorage.setItem(STORAGE_KEY, 'th')
            }
        } catch {
            // Ignore storage access errors in restricted browsing contexts
        }
    }, [])

    useEffect(() => {
        document.documentElement.lang = locale
    }, [locale])

    const setLocale = useCallback((newLocale: Locale) => {
        setLocaleState(newLocale)
        try {
            window.localStorage.setItem(STORAGE_KEY, newLocale)
        } catch {
            // Ignore storage write errors
        }
    }, [])

    const t = useCallback(
        (key: string) => dictionary[locale][key] ?? key,
        [locale]
    )

    const value = useMemo(
        () => ({ locale, setLocale, t }),
        [locale, setLocale, t]
    )

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    )
}

export function useLanguage() {
    const context = useContext(LanguageContext)
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider')
    }
    return context
}
