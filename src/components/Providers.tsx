'use client'

import { MotionConfig } from 'framer-motion'
import { LanguageProvider } from '@/lib/context/language-context'

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <MotionConfig reducedMotion="user">
            <LanguageProvider>{children}</LanguageProvider>
        </MotionConfig>
    )
}
