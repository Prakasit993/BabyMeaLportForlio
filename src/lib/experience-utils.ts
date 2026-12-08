import type { Locale } from '@/lib/context/language-context'
import type { EmploymentType } from '@/lib/types'

const TH_MONTHS_SHORT = [
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.',
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.',
]

const EN_MONTHS_SHORT = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
]

function parseIsoDate(dateStr?: string | null): Date | null {
    if (!dateStr) return null
    const parts = dateStr.split('-').map(Number)
    if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
        const parsed = new Date(dateStr)
        return Number.isNaN(parsed.getTime()) ? null : parsed
    }
    return new Date(parts[0], parts[1] - 1, parts[2] || 1)
}

export function formatMonthYear(dateStr?: string | null, locale: Locale = 'th'): string {
    const date = parseIsoDate(dateStr)
    if (!date) return ''
    const month =
        locale === 'en' ? EN_MONTHS_SHORT[date.getMonth()] : TH_MONTHS_SHORT[date.getMonth()]
    return `${month} ${date.getFullYear()}`
}

export function formatExperiencePeriod(
    startDate: string,
    endDate: string | null | undefined,
    isCurrent: boolean,
    locale: Locale
): string {
    const startLabel = formatMonthYear(startDate, locale)
    const endLabel = isCurrent
        ? locale === 'en'
            ? 'Present'
            : 'ปัจจุบัน'
        : formatMonthYear(endDate, locale)

    if (!startLabel && !endLabel) return ''
    if (!endLabel) return startLabel
    return `${startLabel} – ${endLabel}`
}

export function calculateExperienceDuration(
    startDate: string,
    endDate: string | null | undefined,
    isCurrent: boolean,
    locale: Locale
): string {
    const start = parseIsoDate(startDate)
    const end = isCurrent ? new Date() : parseIsoDate(endDate)
    if (!start || !end) return ''

    let totalMonths =
        (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1
    if (totalMonths < 1) totalMonths = 1

    const years = Math.floor(totalMonths / 12)
    const months = totalMonths % 12

    if (locale === 'en') {
        const parts: string[] = []
        if (years > 0) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`)
        if (months > 0) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`)
        return parts.join(' ')
    }

    const parts: string[] = []
    if (years > 0) parts.push(`${years} ปี`)
    if (months > 0) parts.push(`${months} เดือน`)
    return parts.join(' ')
}

export function getEmploymentTypeLabel(type: EmploymentType, locale: Locale): string {
    const map: Record<EmploymentType, Record<Locale, string>> = {
        full_time: { th: 'งานประจำ', en: 'Full-time' },
        contract: { th: 'สัญญาจ้าง', en: 'Contract' },
        freelance: { th: 'ฟรีแลนซ์', en: 'Freelance' },
        founder: { th: 'ผู้ก่อตั้ง', en: 'Founder' },
        internship: { th: 'ฝึกงาน', en: 'Internship' },
    }
    return map[type]?.[locale] || map.full_time[locale]
}

export const EMPLOYMENT_TYPE_OPTIONS: EmploymentType[] = [
    'full_time',
    'freelance',
    'contract',
    'founder',
    'internship',
]
