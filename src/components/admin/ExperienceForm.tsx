'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { logAudit } from '@/lib/audit'
import { useLanguage } from '@/lib/context/language-context'
import { DEFAULT_EXPERIENCES } from '@/lib/default-data'
import {
    EMPLOYMENT_TYPE_OPTIONS,
    formatExperiencePeriod,
    getEmploymentTypeLabel,
} from '@/lib/experience-utils'
import { BriefcaseIcon, PlusIcon, TrashIcon } from '@/components/Icons'
import type { EmploymentType, WorkExperience } from '@/lib/types'

interface ExperienceFormProps {
    experiences: WorkExperience[]
    userEmail: string
}

interface EditableExperience extends Partial<WorkExperience> {
    _localKey: string
}

interface StatusBanner {
    type: 'success' | 'error'
    text: string
}

function isMissingTableError(msg: string): boolean {
    const lower = msg.toLowerCase()
    return (
        lower.includes('portfolio_experiences') &&
        (lower.includes('does not exist') ||
            lower.includes('schema cache') ||
            lower.includes('could not find the table'))
    )
}

export default function ExperienceForm({
    experiences: initialExperiences,
    userEmail,
}: ExperienceFormProps) {
    const { t, locale } = useLanguage()
    const [items, setItems] = useState<EditableExperience[]>(() =>
        initialExperiences.length > 0
            ? initialExperiences.map((exp, idx) => ({
                  ...exp,
                  _localKey: exp.id || `initial-${idx}`,
                  highlights: exp.highlights || [],
                  highlights_en: exp.highlights_en || [],
                  tech_used: exp.tech_used || [],
              }))
            : DEFAULT_EXPERIENCES.map((exp, idx) => ({
                  ...exp,
                  id: undefined,
                  _localKey: `draft-${idx}`,
              }))
    )

    const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>(() => {
        const firstKey = initialExperiences[0]?.id || 'draft-0'
        return { [firstKey]: true }
    })
    const [saving, setSaving] = useState(false)
    const [status, setStatus] = useState<StatusBanner | null>(null)
    const [showMigrationHelp, setShowMigrationHelp] = useState(false)
    const [pendingDeleteKey, setPendingDeleteKey] = useState<string | null>(null)
    const router = useRouter()

    const isDraftFromDefault = initialExperiences.length === 0

    function updateField<K extends keyof WorkExperience>(
        localKey: string,
        field: K,
        value: WorkExperience[K]
    ) {
        setItems((prev) =>
            prev.map((item) => (item._localKey === localKey ? { ...item, [field]: value } : item))
        )
    }

    function addExperience() {
        const newKey = `new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
        const today = new Date().toISOString().slice(0, 10)
        setItems((prev) => [
            {
                _localKey: newKey,
                company: '',
                company_en: '',
                role: '',
                role_en: '',
                employment_type: 'full_time',
                location: 'กรุงเทพมหานคร',
                location_en: 'Bangkok, Thailand',
                start_date: today,
                end_date: null,
                is_current: true,
                summary: '',
                summary_en: '',
                highlights: [],
                highlights_en: [],
                tech_used: [],
                sort_order: 1,
            },
            ...prev,
        ])
        setExpandedKeys((prev) => ({ ...prev, [newKey]: true }))
    }

    function moveItem(index: number, direction: -1 | 1) {
        const target = index + direction
        if (target < 0 || target >= items.length) return
        setItems((prev) => {
            const next = [...prev]
            const [moved] = next.splice(index, 1)
            next.splice(target, 0, moved)
            return next
        })
    }

    function confirmDelete(localKey: string) {
        setItems((prev) => prev.filter((item) => item._localKey !== localKey))
        setPendingDeleteKey(null)
    }

    function validate(): string {
        for (let i = 0; i < items.length; i++) {
            const exp = items[i]
            const row = i + 1
            if (!exp.role?.trim()) {
                return locale === 'en'
                    ? `Experience #${row}: Role title (TH) is required.`
                    : `รายการ #${row}: กรุณากรอกชื่อตำแหน่งภาษาไทย`
            }
            if (!exp.company?.trim()) {
                return locale === 'en'
                    ? `Experience #${row}: Company / Organization (TH) is required.`
                    : `รายการ #${row}: กรุณากรอกชื่อองค์กรหรือกลุ่มธุรกิจ`
            }
            if (!exp.start_date?.trim()) {
                return locale === 'en'
                    ? `Experience #${row}: Start date is required.`
                    : `รายการ #${row}: กรุณาเลือกวันเริ่มงาน`
            }
        }
        return ''
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSaving(true)
        setStatus(null)
        setShowMigrationHelp(false)

        try {
            const validationError = validate()
            if (validationError) throw new Error(validationError)

            const supabase = createClient()

            const normalized = items.map((exp, index) => ({
                id: exp.id,
                company: exp.company?.trim() || '',
                company_en: exp.company_en?.trim() || null,
                role: exp.role?.trim() || '',
                role_en: exp.role_en?.trim() || null,
                employment_type: (exp.employment_type || 'full_time') as EmploymentType,
                location: exp.location?.trim() || null,
                location_en: exp.location_en?.trim() || null,
                start_date: exp.start_date || new Date().toISOString().slice(0, 10),
                end_date: exp.is_current ? null : exp.end_date || null,
                is_current: Boolean(exp.is_current),
                summary: exp.summary?.trim() || null,
                summary_en: exp.summary_en?.trim() || null,
                highlights: (exp.highlights || []).map((h) => h.trim()).filter(Boolean),
                highlights_en: (exp.highlights_en || []).map((h) => h.trim()).filter(Boolean),
                tech_used: Array.from(
                    new Set((exp.tech_used || []).map((tItem) => tItem.trim()).filter(Boolean))
                ),
                sort_order: index + 1,
            }))

            const existingRows = normalized.filter(
                (row): row is typeof row & { id: string } =>
                    typeof row.id === 'string' && row.id.length > 0
            )
            if (existingRows.length > 0) {
                const { error: upsertError } = await supabase
                    .from('portfolio_experiences')
                    .upsert(existingRows, { onConflict: 'id' })
                if (upsertError) throw upsertError
            }

            const newRows = normalized
                .filter((row) => !row.id)
                .map(({ id: _unused, ...rest }) => rest)
            if (newRows.length > 0) {
                const { error: insertError } = await supabase
                    .from('portfolio_experiences')
                    .insert(newRows)
                if (insertError) throw insertError
            }

            const currentIds = existingRows.map((r) => r.id)
            const removedIds = initialExperiences
                .map((r) => r.id)
                .filter((id) => !currentIds.includes(id))
            if (removedIds.length > 0) {
                const { error: deleteError } = await supabase
                    .from('portfolio_experiences')
                    .delete()
                    .in('id', removedIds)
                if (deleteError) throw deleteError
            }

            await logAudit({
                action: 'UPDATE',
                tableName: 'portfolio_experiences',
                newData: { experiences: normalized },
                userEmail,
            })

            setStatus({ type: 'success', text: t('admin.success') })
            router.refresh()
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            if (isMissingTableError(msg)) {
                setShowMigrationHelp(true)
            }
            setStatus({
                type: 'error',
                text: `${t('admin.error')}${msg ? `: ${msg}` : ''}`,
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-white">{t('admin.experience.title')}</h2>
                <button
                    type="button"
                    onClick={addExperience}
                    className="admin-button admin-button-secondary text-sm"
                >
                    <PlusIcon className="w-4 h-4" />
                    <span>{t('admin.add_experience')}</span>
                </button>
            </div>

            {isDraftFromDefault && !showMigrationHelp && (
                <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/25 text-xs sm:text-sm text-indigo-100 leading-relaxed">
                    {locale === 'en'
                        ? 'Loaded NDA-safe starter experience entries. Run portfolio_experiences_create.sql once in Supabase SQL Editor, then click Save All Changes.'
                        : 'โหลดข้อมูลประสบการณ์เริ่มต้นแบบสงวนชื่อองค์กรให้แล้ว หากยังไม่เคยสร้างตาราง ให้รันไฟล์ portfolio_experiences_create.sql ใน Supabase SQL Editor 1 ครั้ง แล้วกดบันทึกได้เลยครับ'}
                </div>
            )}

            {showMigrationHelp && (
                <div
                    role="alert"
                    className="p-4 rounded-2xl bg-sky-500/10 border border-sky-400/30 text-xs sm:text-sm text-sky-100 leading-relaxed"
                >
                    <p className="font-bold text-white mb-1">
                        {locale === 'en'
                            ? 'One-time SQL migration required'
                            : 'ยังไม่ได้สร้างตาราง portfolio_experiences ใน Supabase'}
                    </p>
                    <p>
                        {locale === 'en'
                            ? 'Run portfolio_experiences_create.sql in Supabase SQL Editor once, then click Save All Changes again.'
                            : 'กรุณารันไฟล์ portfolio_experiences_create.sql ใน Supabase SQL Editor 1 ครั้ง แล้วกลับมากดบันทึกอีกครั้งครับ'}
                    </p>
                </div>
            )}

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

            <div className="space-y-5">
                {items.map((exp, index) => {
                    const isExpanded = Boolean(expandedKeys[exp._localKey])
                    const period = exp.start_date
                        ? formatExperiencePeriod(
                              exp.start_date,
                              exp.end_date,
                              Boolean(exp.is_current),
                              locale
                          )
                        : ''

                    return (
                        <div
                            key={exp._localKey}
                            className="p-5 sm:p-6 bg-white/[0.03] border border-white/10 rounded-2xl"
                        >
                            {/* Card Header */}
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="w-8 h-8 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center font-bold text-sm text-indigo-200 shrink-0 tabular-nums">
                                        {index + 1}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="font-bold text-white text-sm sm:text-base truncate">
                                            {exp.role || (locale === 'en' ? 'Untitled Role' : 'ยังไม่มีชื่อตำแหน่ง')}
                                        </p>
                                        <p className="text-xs text-[var(--text-muted)] truncate flex items-center gap-1.5">
                                            <BriefcaseIcon className="w-3.5 h-3.5 shrink-0" />
                                            <span>{exp.company || '—'}</span>
                                            {period && <span>· {period}</span>}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                        type="button"
                                        disabled={index === 0}
                                        onClick={() => moveItem(index, -1)}
                                        aria-label="Move up"
                                        className="min-h-[36px] min-w-[36px] rounded-lg bg-white/[0.06] border border-white/10 text-xs font-bold text-slate-200 hover:bg-white/12 disabled:opacity-35 cursor-pointer"
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        disabled={index === items.length - 1}
                                        onClick={() => moveItem(index, 1)}
                                        aria-label="Move down"
                                        className="min-h-[36px] min-w-[36px] rounded-lg bg-white/[0.06] border border-white/10 text-xs font-bold text-slate-200 hover:bg-white/12 disabled:opacity-35 cursor-pointer"
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpandedKeys((prev) => ({
                                                ...prev,
                                                [exp._localKey]: !prev[exp._localKey],
                                            }))
                                        }
                                        aria-expanded={isExpanded}
                                        className="min-h-[36px] px-3 rounded-lg bg-white/[0.06] border border-white/10 text-xs font-semibold text-slate-200 hover:bg-white/12 cursor-pointer"
                                    >
                                        {isExpanded
                                            ? locale === 'en' ? 'Collapse' : 'ย่อลง'
                                            : locale === 'en' ? 'Edit' : 'แก้ไข'}
                                    </button>

                                    {pendingDeleteKey === exp._localKey ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => confirmDelete(exp._localKey)}
                                                className="min-h-[36px] px-3 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 cursor-pointer"
                                            >
                                                {locale === 'en' ? 'Confirm' : 'ยืนยันลบ'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPendingDeleteKey(null)}
                                                className="min-h-[36px] px-3 rounded-lg bg-white/10 text-slate-200 text-xs font-semibold cursor-pointer"
                                            >
                                                {locale === 'en' ? 'Cancel' : 'ยกเลิก'}
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setPendingDeleteKey(exp._localKey)}
                                            aria-label="Delete experience"
                                            className="min-h-[36px] px-2.5 rounded-lg bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 inline-flex items-center cursor-pointer"
                                        >
                                            <TrashIcon className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {isExpanded && (
                                <div className="space-y-5 pt-4 border-t border-white/[0.08]">
                                    {/* Dates + Employment Type */}
                                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <div>
                                            <label
                                                htmlFor={`exp-type-${exp._localKey}`}
                                                className="admin-label"
                                            >
                                                {locale === 'en' ? 'Employment Type' : 'ประเภทงาน'}
                                            </label>
                                            <select
                                                id={`exp-type-${exp._localKey}`}
                                                value={exp.employment_type || 'full_time'}
                                                onChange={(e) =>
                                                    updateField(
                                                        exp._localKey,
                                                        'employment_type',
                                                        e.target.value as EmploymentType
                                                    )
                                                }
                                                className="admin-input"
                                            >
                                                {EMPLOYMENT_TYPE_OPTIONS.map((opt) => (
                                                    <option key={opt} value={opt}>
                                                        {getEmploymentTypeLabel(opt, locale)}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor={`exp-start-${exp._localKey}`}
                                                className="admin-label"
                                            >
                                                {locale === 'en' ? 'Start Date *' : 'วันเริ่มงาน *'}
                                            </label>
                                            <input
                                                id={`exp-start-${exp._localKey}`}
                                                type="date"
                                                value={exp.start_date || ''}
                                                onChange={(e) =>
                                                    updateField(
                                                        exp._localKey,
                                                        'start_date',
                                                        e.target.value
                                                    )
                                                }
                                                className="admin-input"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor={`exp-end-${exp._localKey}`}
                                                className="admin-label"
                                            >
                                                {locale === 'en' ? 'End Date' : 'วันสิ้นสุด'}
                                            </label>
                                            <input
                                                id={`exp-end-${exp._localKey}`}
                                                type="date"
                                                disabled={Boolean(exp.is_current)}
                                                value={exp.is_current ? '' : exp.end_date || ''}
                                                onChange={(e) =>
                                                    updateField(
                                                        exp._localKey,
                                                        'end_date',
                                                        e.target.value || null
                                                    )
                                                }
                                                className="admin-input disabled:opacity-40"
                                            />
                                        </div>

                                        <div className="flex items-end pb-2">
                                            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-emerald-300 cursor-pointer select-none">
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(exp.is_current)}
                                                    onChange={(e) => {
                                                        updateField(
                                                            exp._localKey,
                                                            'is_current',
                                                            e.target.checked
                                                        )
                                                        if (e.target.checked) {
                                                            updateField(
                                                                exp._localKey,
                                                                'end_date',
                                                                null
                                                            )
                                                        }
                                                    }}
                                                    className="accent-emerald-500 w-4 h-4 rounded"
                                                />
                                                <span>
                                                    {locale === 'en' ? 'Current role' : 'ทำงานอยู่ปัจจุบัน'}
                                                </span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* TH vs EN Content */}
                                    <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-white/[0.08]">
                                        {/* Thai */}
                                        <div className="space-y-4">
                                            <h4 className="admin-section-header text-indigo-300">
                                                {t('admin.content.thai')}
                                            </h4>
                                            <div>
                                                <label className="admin-label">ตำแหน่ง (TH) *</label>
                                                <input
                                                    type="text"
                                                    value={exp.role || ''}
                                                    onChange={(e) =>
                                                        updateField(exp._localKey, 'role', e.target.value)
                                                    }
                                                    className="admin-input"
                                                    placeholder="IT Support & Digital Marketing Systems"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="admin-label">บริษัท / องค์กร (TH) *</label>
                                                <input
                                                    type="text"
                                                    value={exp.company || ''}
                                                    onChange={(e) =>
                                                        updateField(exp._localKey, 'company', e.target.value)
                                                    }
                                                    className="admin-input"
                                                    placeholder="กลุ่มธุรกิจคลินิกศัลยกรรมและสุขภาพ (สงวนชื่อองค์กร)"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="admin-label">สถานที่ (TH)</label>
                                                <input
                                                    type="text"
                                                    value={exp.location || ''}
                                                    onChange={(e) =>
                                                        updateField(exp._localKey, 'location', e.target.value)
                                                    }
                                                    className="admin-input"
                                                    placeholder="กรุงเทพมหานคร"
                                                />
                                            </div>
                                            <div>
                                                <label className="admin-label">สรุปบทบาทสั้น ๆ (TH)</label>
                                                <textarea
                                                    rows={3}
                                                    value={exp.summary || ''}
                                                    onChange={(e) =>
                                                        updateField(exp._localKey, 'summary', e.target.value)
                                                    }
                                                    className="admin-input resize-y"
                                                />
                                            </div>
                                            <div>
                                                <label className="admin-label">
                                                    หน้าที่และผลงานเด่น (TH — 1 บรรทัด = 1 ข้อ)
                                                </label>
                                                <textarea
                                                    rows={5}
                                                    value={(exp.highlights || []).join('\n')}
                                                    onChange={(e) =>
                                                        updateField(
                                                            exp._localKey,
                                                            'highlights',
                                                            e.target.value.split('\n')
                                                        )
                                                    }
                                                    className="admin-input resize-y"
                                                    placeholder="หัวข้อ: รายละเอียดผลงาน..."
                                                />
                                            </div>
                                        </div>

                                        {/* English */}
                                        <div className="space-y-4">
                                            <h4 className="admin-section-header text-violet-300">
                                                {t('admin.content.english')}
                                            </h4>
                                            <div>
                                                <label className="admin-label">Role Title (EN)</label>
                                                <input
                                                    type="text"
                                                    value={exp.role_en || ''}
                                                    onChange={(e) =>
                                                        updateField(exp._localKey, 'role_en', e.target.value)
                                                    }
                                                    className="admin-input"
                                                    placeholder="IT Operations & Marketing Data Specialist"
                                                />
                                            </div>
                                            <div>
                                                <label className="admin-label">Company / Organization (EN)</label>
                                                <input
                                                    type="text"
                                                    value={exp.company_en || ''}
                                                    onChange={(e) =>
                                                        updateField(exp._localKey, 'company_en', e.target.value)
                                                    }
                                                    className="admin-input"
                                                    placeholder="Healthcare & Aesthetic Clinic Group (Confidential)"
                                                />
                                            </div>
                                            <div>
                                                <label className="admin-label">Location (EN)</label>
                                                <input
                                                    type="text"
                                                    value={exp.location_en || ''}
                                                    onChange={(e) =>
                                                        updateField(exp._localKey, 'location_en', e.target.value)
                                                    }
                                                    className="admin-input"
                                                    placeholder="Bangkok, Thailand"
                                                />
                                            </div>
                                            <div>
                                                <label className="admin-label">Role Summary (EN)</label>
                                                <textarea
                                                    rows={3}
                                                    value={exp.summary_en || ''}
                                                    onChange={(e) =>
                                                        updateField(exp._localKey, 'summary_en', e.target.value)
                                                    }
                                                    className="admin-input resize-y"
                                                />
                                            </div>
                                            <div>
                                                <label className="admin-label">
                                                    Key Responsibilities & Impact (EN — 1 line per bullet)
                                                </label>
                                                <textarea
                                                    rows={5}
                                                    value={(exp.highlights_en || []).join('\n')}
                                                    onChange={(e) =>
                                                        updateField(
                                                            exp._localKey,
                                                            'highlights_en',
                                                            e.target.value.split('\n')
                                                        )
                                                    }
                                                    className="admin-input resize-y"
                                                    placeholder="Area: Achievement details..."
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Tech & Tools Used */}
                                    <div className="pt-4 border-t border-white/[0.08]">
                                        <label className="admin-label">
                                            {locale === 'en'
                                                ? 'Tools & Technologies Used (comma separated)'
                                                : 'เครื่องมือและเทคโนโลยีที่ใช้ (คั่นด้วย ,)'}
                                        </label>
                                        <input
                                            type="text"
                                            value={(exp.tech_used || []).join(', ')}
                                            onChange={(e) =>
                                                updateField(
                                                    exp._localKey,
                                                    'tech_used',
                                                    e.target.value
                                                        .split(',')
                                                        .map((s) => s.trim())
                                                        .filter(Boolean)
                                                )
                                            }
                                            className="admin-input"
                                            placeholder="PHP / Laravel, WordPress, Cloudflare, NAS, Supabase, Claude AI, Meta Ads"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            <div className="flex justify-end pt-2">
                <button type="submit" disabled={saving} className="admin-button min-w-[200px]">
                    {saving ? t('admin.loading') : t('admin.save_all')}
                </button>
            </div>
        </form>
    )
}
