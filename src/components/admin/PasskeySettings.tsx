'use client'

import { useEffect, useState } from 'react'
import {
    isWebAuthnSupported,
    registerPasskey,
    getRegisteredPasskeys,
    deletePasskey,
} from '@/lib/passkey'
import type { PasskeyRow } from '@/lib/admin-actions'
import { useLanguage } from '@/lib/context/language-context'
import { CheckIcon, LockIcon, PlusIcon, ShieldCheckIcon, TrashIcon } from '@/components/Icons'

interface PasskeySettingsProps {
    userEmail: string
    isStrictLockEnabled?: boolean
}

interface StatusBanner {
    type: 'success' | 'error'
    text: string
}

export default function PasskeySettings({
    userEmail,
    isStrictLockEnabled = false,
}: PasskeySettingsProps) {
    const { t, locale } = useLanguage()
    const [passkeys, setPasskeys] = useState<PasskeyRow[]>([])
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
            await registerPasskey(deviceName.trim(), userEmail)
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
        <div className="space-y-5">
            {/* Compact Security Status Strip */}
            <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-500/[0.08] border border-emerald-400/25 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                        <CheckIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-xs font-bold text-white">
                            {locale === 'th' ? 'สิทธิ์ผู้ดูแลระบบเฉพาะคุณ' : 'Owner-Only Session'}
                        </p>
                        <p className="text-[11px] text-emerald-200/80 truncate">{userEmail}</p>
                    </div>
                </div>

                <div
                    className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                        isStrictLockEnabled
                            ? 'bg-emerald-500/[0.08] border-emerald-400/25'
                            : 'bg-amber-500/[0.08] border-amber-400/30'
                    }`}
                >
                    <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isStrictLockEnabled
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-amber-500/20 text-amber-300'
                        }`}
                    >
                        <ShieldCheckIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-xs font-bold text-white">
                            {isStrictLockEnabled
                                ? locale === 'th'
                                    ? 'Strict Server DB Lock: เปิดใช้งานแล้ว'
                                    : 'Strict Server DB Lock: Active'
                                : locale === 'th'
                                  ? 'Strict DB Lock: รอตั้งค่า Key + SQL'
                                  : 'Strict DB Lock: Pending Key + SQL'}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                            {isStrictLockEnabled
                                ? 'SUPABASE_SERVICE_ROLE_KEY · Active'
                                : 'เพิ่ม SUPABASE_SERVICE_ROLE_KEY + รัน portfolio_security_lockdown.sql'}
                        </p>
                    </div>
                </div>
            </div>

            {status && (
                <div
                    role={status.type === 'error' ? 'alert' : 'status'}
                    className={`px-4 py-3 rounded-xl text-xs font-semibold border ${
                        status.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300'
                            : 'bg-red-500/10 border-red-400/30 text-red-300'
                    }`}
                >
                    {status.text}
                </div>
            )}

            {/* Compact Register Bar */}
            <div className="p-4 bg-white/[0.025] border border-white/10 rounded-2xl space-y-3">
                <div className="flex items-center gap-2.5">
                    <ShieldCheckIcon className="w-4 h-4 text-indigo-300 shrink-0" />
                    <span className="text-sm font-semibold text-white">
                        Passkey / Biometric
                    </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                        id="passkey-device-name"
                        type="text"
                        value={deviceName}
                        onChange={(e) => setDeviceName(e.target.value)}
                        aria-label={locale === 'th' ? 'ชื่ออุปกรณ์' : 'Device Name'}
                        placeholder={
                            locale === 'th' ? 'ชื่ออุปกรณ์ (เช่น MacBook, iPhone)' : 'Device (e.g., MacBook, iPhone)'
                        }
                        className="admin-input flex-1"
                    />
                    <button
                        type="button"
                        onClick={handleRegister}
                        disabled={loading}
                        className="admin-button shrink-0 min-w-[140px]"
                    >
                        <PlusIcon className="w-4 h-4" />
                        <span>
                            {loading
                                ? t('admin.loading')
                                : locale === 'th' ? 'เพิ่ม Passkey' : 'Add Passkey'}
                        </span>
                    </button>
                </div>
            </div>

            {/* Registered Passkeys */}
            <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-[var(--text-muted)]">
                    {locale === 'th'
                        ? `อุปกรณ์ที่ผูกไว้ (${passkeys.length})`
                        : `Registered (${passkeys.length})`}
                </h4>

                {passkeys.length === 0 ? (
                    <div className="p-6 bg-white/[0.02] border border-dashed border-white/12 rounded-2xl text-center">
                        <p className="text-xs text-[var(--text-muted)]">
                            {locale === 'th' ? 'ยังไม่มี Passkey' : 'No passkeys yet.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-2.5">
                        {passkeys.map((passkey) => (
                            <div
                                key={passkey.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white/[0.025] border border-white/10 rounded-xl"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-9 h-9 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-indigo-300 shrink-0">
                                        <LockIcon className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-sm text-white truncate">
                                            {passkey.device_name || 'Device'}
                                        </p>
                                        <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                                            {new Date(passkey.created_at).toLocaleDateString(
                                                locale === 'th' ? 'th-TH' : 'en-US'
                                            )}
                                            {passkey.last_used_at &&
                                                ` · ${new Date(passkey.last_used_at).toLocaleDateString(
                                                    locale === 'th' ? 'th-TH' : 'en-US'
                                                )}`}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5">
                                    {pendingDeleteId === passkey.id ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => confirmDelete(passkey.id)}
                                                className="min-h-[32px] px-2.5 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors cursor-pointer"
                                            >
                                                {locale === 'th' ? 'ยืนยัน' : 'Confirm'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPendingDeleteId(null)}
                                                className="min-h-[32px] px-2.5 rounded-lg bg-white/10 text-slate-200 text-xs font-semibold hover:bg-white/15 transition-colors cursor-pointer"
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
                                            className="min-h-[34px] min-w-[34px] rounded-lg text-red-300/75 hover:text-red-300 hover:bg-red-500/15 flex items-center justify-center transition-colors cursor-pointer"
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
