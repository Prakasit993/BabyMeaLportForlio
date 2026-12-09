'use server'

import { cookies } from 'next/headers'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

interface LoginResult {
    success?: boolean
    error?: string
}

function getJwtSecret(): string | null {
    return process.env.JWT_SECRET?.trim() || null
}

export async function loginAction(formData: FormData): Promise<LoginResult> {
    const rawEmail = formData.get('email')
    const rawPassword = formData.get('password')

    if (typeof rawEmail !== 'string' || typeof rawPassword !== 'string') {
        return { error: 'กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน' }
    }

    const email = rawEmail.trim().toLowerCase()
    const password = rawPassword

    const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const configuredHash = process.env.ADMIN_PASSWORD_HASH?.trim()
    const jwtSecret = getJwtSecret()

    if (!configuredEmail || !configuredHash || !jwtSecret) {
        console.error('Missing ADMIN_EMAIL, ADMIN_PASSWORD_HASH, or JWT_SECRET in environment.')
        return { error: 'ระบบยังไม่ได้ตั้งค่าบัญชีผู้ดูแล (Environment variables)' }
    }

    if (!configuredHash.startsWith('$2') || configuredHash.length < 59) {
        console.error(
            'Invalid ADMIN_PASSWORD_HASH format (length ' +
                configuredHash.length +
                '). In .env.local, escape every $ as \\$ so Next.js dotenv-expand does not strip the bcrypt prefix.'
        )
        return {
            error:
                process.env.NODE_ENV !== 'production'
                    ? 'ค่า ADMIN_PASSWORD_HASH ใน .env.local ถูกตัดข้อความ (ต้องใส่ \\$ หน้าเครื่องหมาย $ ทุกตัว)'
                    : 'ระบบยังไม่ได้ตั้งค่าบัญชีผู้ดูแล (Environment variables)',
        }
    }

    const emailMatches = email === configuredEmail
    const passwordMatches = await bcrypt.compare(password, configuredHash).catch(() => false)

    if (!emailMatches || !passwordMatches) {
        return { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }
    }

    const token = jwt.sign({ email: configuredEmail }, jwtSecret, { expiresIn: '7d' })

    const cookieStore = await cookies()
    cookieStore.set('admin_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
    })

    return { success: true }
}

export async function logoutAction() {
    const cookieStore = await cookies()
    cookieStore.delete('admin_token')
}

export async function getAdminSession(): Promise<{ email: string } | null> {
    const jwtSecret = getJwtSecret()
    const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    if (!jwtSecret || !configuredEmail) return null

    const cookieStore = await cookies()
    const token = cookieStore.get('admin_token')?.value

    if (!token) return null

    try {
        const decoded = jwt.verify(token, jwtSecret)
        if (
            typeof decoded === 'object' &&
            decoded !== null &&
            typeof decoded.email === 'string' &&
            decoded.email.trim().toLowerCase() === configuredEmail
        ) {
            return { email: configuredEmail }
        }
        return null
    } catch {
        return null
    }
}
