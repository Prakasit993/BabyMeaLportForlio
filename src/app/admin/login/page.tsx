'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { loginAction } from '@/lib/auth-actions'
import BrandLogo from '@/components/BrandLogo'
import { ArrowRightIcon, EyeIcon, EyeOffIcon } from '@/components/Icons'

export default function AdminLoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const router = useRouter()

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const urlError = params.get('error')
        if (urlError === 'unauthorized') {
            setError('คุณไม่มีสิทธิ์เข้าถึงหน้านี้ (Unauthorized)')
        } else if (urlError === 'auth_code_error') {
            setError('ไม่สามารถยืนยันตัวตนได้ กรุณาลองเข้าสู่ระบบอีกครั้ง')
        }
    }, [])

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const formData = new FormData()
            formData.append('email', email)
            formData.append('password', password)

            const result = await loginAction(formData)

            if (result?.error) {
                setError(result.error)
                return
            }

            if (result?.success) {
                router.push('/admin')
                router.refresh()
            }
        } catch {
            setError('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-[100dvh] flex items-center justify-center px-4 sm:px-6 py-12 relative">
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="w-full max-w-sm relative z-10"
            >
                {/* Header */}
                <div className="text-center mb-6">
                    <BrandLogo className="w-14 h-14 mx-auto mb-4 shadow-[0_0_32px_rgba(99,102,241,0.28)] rounded-2xl" />
                    <h1 className="text-2xl font-extrabold gradient-text mb-1">Admin</h1>
                    <p className="text-[var(--text-muted)] text-xs">
                        เข้าสู่ระบบจัดการ Portfolio
                    </p>
                </div>

                {/* Login Form */}
                <form
                    onSubmit={handleLogin}
                    className="glass-card p-6 space-y-4"
                    noValidate
                >
                    {error && (
                        <div
                            role="alert"
                            className="p-3 bg-red-500/10 border border-red-400/30 rounded-xl text-red-300 text-xs leading-relaxed"
                        >
                            {error}
                        </div>
                    )}

                    <div className="space-y-3.5">
                        <div>
                            <label htmlFor="admin-email" className="admin-label">
                                Email
                            </label>
                            <input
                                id="admin-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="admin-input"
                                placeholder="your.email@example.com"
                                required
                                autoComplete="email"
                            />
                        </div>

                        <div>
                            <label htmlFor="admin-password" className="admin-label">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="admin-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="admin-input pr-11"
                                    placeholder="••••••••"
                                    required
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    {showPassword ? (
                                        <EyeOffIcon className="w-4 h-4" />
                                    ) : (
                                        <EyeIcon className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !email.trim() || !password}
                        className="admin-button w-full py-2.5 text-sm"
                    >
                        {loading ? (
                            <span className="inline-flex items-center gap-2">
                                <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                <span>กำลังเข้าสู่ระบบ...</span>
                            </span>
                        ) : (
                            <>
                                <span>เข้าสู่ระบบ</span>
                                <ArrowRightIcon className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </form>

                {/* Back link */}
                <p className="text-center mt-6">
                    <Link
                        href="/"
                        className="text-[var(--text-muted)] hover:text-white transition-colors text-xs inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
                    >
                        <span aria-hidden="true">←</span>
                        <span>กลับหน้าเว็บ</span>
                    </Link>
                </p>
            </motion.div>
        </div>
    )
}
