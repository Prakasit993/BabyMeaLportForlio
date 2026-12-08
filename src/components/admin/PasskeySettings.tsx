'use client'

import { useEffect, useState } from 'react'
import {
    isWebAuthnSupported,
    registerPasskey,
    getRegisteredPasskeys,
    deletePasskey,
} from '@/lib/passkey'
import { useLanguage } from '@/lib/context/language-context'
import { LockIcon, PlusIcon, ShieldCheckIcon, TrashIcon } from '@/components/Icons'

interface Passkey {
    id: string
    credential_id: string
    device_name: string
    created_at: string
    last_used_at: string | null
}

interface StatusBanner {
    type: 'success' | 'error'
    text: string
}

export default function PasskeySettings() {
    const { t, locale } = useLanguage()
    const [passkeys, setPasskeys] = useState<Passkey[]>([])
    const [loading, setLoading] = useState(false)
    const [status, setStatus] = useState<StatusBanner | null>(null)
    const [deviceName, setDeviceName] = useState('')
    const [supported, setSupported] = useState(true)
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

    useEffect(() => {
        setSupported(isWebAuthnSupported())
        loadPasskeys()
    }, [])

    async function loadPasskeys() {
        const keys = await getRegisteredPasskeys()
        setPasskeys(keys)
    }

    async function handleRegister() {
        if (!deviceName.trim()) {
            setStatus({
                type: 'error',
                text: locale === 'th' ? 'กรุณาใส่ชื่ออุปกรณ์ก่อนลงทะเบียน' : 'Please enter a device name.',
            })
            return
        }

        setLoading(true)
        setStatus(null)

        try {
            await registerPasskey(deviceName.trim())
            setStatus({ type: 'success', text: t('admin.success') })
            setDeviceName('')
            await loadPasskeys()
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            setStatus({
                type: 'error',
                text: `${t('admin.error')}${msg ? `: ${msg}` : ''}`,
            })
        } finally {
            setLoading(false)
        }
    }

    async function confirmDelete(id: string) {
        setStatus(null)
        try {
            await deletePasskey(id)
            setPendingDeleteId(null)
            setStatus({ type: 'success', text: t('admin.success') })
            await loadPasskeys()
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            setStatus({
                type: 'error',
                text: `${t('admin.error')}${msg ? `: ${msg}` : ''}`,
            })
        }
    }

    if (!supported) {
        return (
            <div className="p-6 bg-amber-500/10 border border-amber-400/30 rounded-2xl">
                <h3 className="font-bold text-amber-300 mb-2">
                    WebAuthn {locale === 'th' ? 'ไม่รองรับบนอุปกรณ์นี้' : 'Not Supported'}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                    {locale === 'th'
                        ? 'เบราว์เซอร์หรืออุปกรณ์ของคุณไม่รองรับ Passkey / Fingerprint กรุณาใช้ Chrome, Safari หรือ Edge เวอร์ชันล่าสุด'
                        : 'Your browser or device does not support Passkeys. Please use the latest version of Chrome, Safari, or Edge.'}
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 flex items-center justify-center shrink-0">
                    <ShieldCheckIcon className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Passkey / Biometric Authentication</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                        {locale === 'th'
                            ? 'เพิ่มความปลอดภัยด้วยลายนิ้วมือ, Face ID หรือ Windows Hello'
                            : 'Enhance security with Fingerprint, Face ID, or Windows Hello.'}
                    </p>
                </div>
            </div>

            {status && (
                <div
                    role={status.type === 'error' ? 'alert' : 'status'}
                    className={`p-4 rounded-xl text-sm font-semibold border ${
                        status.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300'
                            : 'bg-red-500/10 border-red-400/30 text-red-300'
                    }`}
                >
                    {status.text}
                </div>
            )}

            {/* Register New Passkey */}
            <div className="p-6 bg-white/[0.03] border border-white/10 rounded-2xl space-y-4">
                <label htmlFor="passkey-device-name" className="admin-label mb-0">
                    {locale === 'th' ? 'เพิ่ม Passkey ใหม่' : 'Register New Passkey'}
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <input
                        id="passkey-device-name"
                        type="text"
                        value={deviceName}
                        onChange={(e) => setDeviceName(e.target.value)}
                        placeholder={
                            locale === 'th'
                                ? 'ชื่ออุปกรณ์ (เช่น MacBook, iPhone, Windows PC)'
                                : 'Device Name (e.g., MacBook, iPhone, Windows PC)'
                        }
                        className="admin-input flex-1"
                    />
                    <button
                        type="button"
                        onClick={handleRegister}
                        disabled={loading}
                        className="admin-button min-w-[164px]"
                    >
                        <PlusIcon className="w-4 h-4" />
                        <span>
                            {loading
                                ? t('admin.loading')
                                : locale === 'th' ? 'เพิ่ม Passkey' : 'Add Passkey'}
                        </span>
                    </button>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                    {locale === 'th'
                        ? 'คลิกเพิ่มแล้วใช้ลายนิ้วมือ Face ID หรือ Windows Hello เพื่อยืนยันตัวตน'
                        : 'Click Add Passkey and confirm with your device biometric prompt.'}
                </p>
            </div>

            {/* Registered Passkeys */}
            <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                    {locale === 'th' ? 'Passkeys ที่ลงทะเบียนแล้ว' : 'Registered Passkeys'}
                </h4>

                {passkeys.length === 0 ? (
                    <div className="p-8 bg-white/[0.02] border border-dashed border-white/12 rounded-2xl text-center">
                        <p className="text-sm text-[var(--text-muted)]">
                            {locale === 'th'
                                ? 'ยังไม่มี Passkey ที่ลงทะเบียนในระบบ'
                                : 'No passkeys registered yet.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        {passkeys.map((passkey) => (
                            <div
                                key={passkey.id}
                                className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white/[0.035] border border-white/10 rounded-2xl"
                            >
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-indigo-300 shrink-0">
                                        <LockIcon className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-sm text-white truncate">
                                            {passkey.device_name || 'Unknown Device'}
                                        </p>
                                        <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                                            {locale === 'th' ? 'เพิ่มเมื่อ' : 'Added'}:{' '}
                                            {new Date(passkey.created_at).toLocaleDateString(
                                                locale === 'th' ? 'th-TH' : 'en-US'
                                            )}
                                            {passkey.last_used_at && (
                                                <>
                                                    {' • '}
                                                    {locale === 'th' ? 'ใช้ล่าสุด' : 'Last used'}:{' '}
                                                    {new Date(passkey.last_used_at).toLocaleDateString(
                                                        locale === 'th' ? 'th-TH' : 'en-US'
                                                    )}
                                                </>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    {pendingDeleteId === passkey.id ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => confirmDelete(passkey.id)}
                                                className="min-h-[36px] px-3 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors cursor-pointer"
                                            >
                                                {locale === 'th' ? 'ยืนยันลบ' : 'Confirm'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPendingDeleteId(null)}
                                                className="min-h-[36px] px-3 rounded-lg bg-white/10 text-slate-200 text-xs font-semibold hover:bg-white/15 transition-colors cursor-pointer"
                                            >
                                                {locale === 'th' ? 'ยกเลิก' : 'Cancel'}
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setPendingDeleteId(passkey.id)}
                                            aria-label={locale === 'th' ? 'ลบ Passkey' : 'Delete Passkey'}
                                            title={locale === 'th' ? 'ลบ' : 'Delete'}
                                            className="min-h-[40px] min-w-[40px] rounded-xl text-red-300/75 hover:text-red-300 hover:bg-red-500/15 flex items-center justify-center transition-colors cursor-pointer"
                                        >
                                            <TrashIcon className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
