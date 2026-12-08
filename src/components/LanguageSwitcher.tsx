'use client'

import { useLanguage } from '@/lib/context/language-context'

interface LanguageSwitcherProps {
    variant?: 'inline' | 'floating'
    className?: string
}

export default function LanguageSwitcher({
    variant = 'inline',
    className = '',
}: LanguageSwitcherProps) {
    const { locale, setLocale } = useLanguage()

    const wrapperClasses =
        variant === 'floating'
            ? 'fixed top-4 right-4 z-[60] shadow-2xl'
            : 'relative'

    return (
        <div
            role="group"
            aria-label="Language switcher"
            className={`${wrapperClasses} inline-flex items-center gap-1 p-1 bg-white/[0.06] border border-white/10 rounded-full backdrop-blur-xl ${className}`}
        >
            <button
                type="button"
                onClick={() => setLocale('th')}
                aria-pressed={locale === 'th'}
                aria-label="Switch language to Thai"
                className={`min-h-[34px] min-w-[40px] px-3 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer ${
                    locale === 'th'
                        ? 'bg-[var(--accent-primary)] text-white shadow-md shadow-indigo-500/30'
                        : 'text-[var(--text-muted)] hover:text-white'
                }`}
            >
                TH
            </button>
            <button
                type="button"
                onClick={() => setLocale('en')}
                aria-pressed={locale === 'en'}
                aria-label="Switch language to English"
                className={`min-h-[34px] min-w-[40px] px-3 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer ${
                    locale === 'en'
                        ? 'bg-[var(--accent-primary)] text-white shadow-md shadow-indigo-500/30'
                        : 'text-[var(--text-muted)] hover:text-white'
                }`}
            >
                EN
            </button>
        </div>
    )
}
