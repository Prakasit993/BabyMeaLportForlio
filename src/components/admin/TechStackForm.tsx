'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveTechStackAction } from '@/lib/admin-actions'
import { useLanguage } from '@/lib/context/language-context'
import { PlusIcon, TrashIcon } from '@/components/Icons'
import type { TechStack } from '@/lib/types'

interface TechStackFormProps {
    techStack: TechStack[]
    userEmail: string
}

interface EditableTechStack extends Partial<TechStack> {
    _localKey: string
}

interface StatusBanner {
    type: 'success' | 'error'
    text: string
}

export default function TechStackForm({ techStack: initialStack }: TechStackFormProps) {
    const { t, locale } = useLanguage()
    const [techStack, setTechStack] = useState<EditableTechStack[]>(() =>
        initialStack.length > 0
            ? initialStack.map((item, idx) => ({
                  ...item,
                  _localKey: item.id || `initial-${idx}`,
              }))
            : [
                  {
                      _localKey: 'new-0',
                      category: 'Frontend',
                      category_en: 'Frontend',
                      icon: '🎨',
                      items: [],
                      sort_order: 1,
                  },
              ]
    )
    const [saving, setSaving] = useState(false)
    const [status, setStatus] = useState<StatusBanner | null>(null)
    const [pendingDeleteKey, setPendingDeleteKey] = useState<string | null>(null)
    const router = useRouter()

    function handleChange(localKey: string, field: keyof TechStack, value: string | string[]) {
        setTechStack((prev) =>
            prev.map((item) => (item._localKey === localKey ? { ...item, [field]: value } : item))
        )
    }

    function handleItemsChange(localKey: string, value: string) {
        const items = value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        handleChange(localKey, 'items', items)
    }

    function addCategory() {
        setTechStack((prev) => [
            ...prev,
            {
                _localKey: `new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                category: '',
                category_en: '',
                icon: '⚙️',
                items: [],
                sort_order: prev.length + 1,
            },
        ])
    }

    function confirmRemoveCategory(localKey: string) {
        if (techStack.length <= 1) return
        setTechStack((prev) => prev.filter((item) => item._localKey !== localKey))
        setPendingDeleteKey(null)
    }

    function validateStack(): string {
        for (let i = 0; i < techStack.length; i++) {
            const cat = techStack[i]
            if (!cat.category?.trim()) {
                return locale === 'en'
                    ? `Category #${i + 1}: Thai category name is required.`
                    : `หมวดหมู่ #${i + 1}: กรุณากรอกชื่อหมวดหมู่ภาษาไทย`
            }
        }
        return ''
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSaving(true)
        setStatus(null)

        try {
            const validationError = validateStack()
            if (validationError) throw new Error(validationError)

            const normalized = techStack.map((item, index) => ({
                id: item.id,
                category: item.category?.trim() || '',
                category_en: item.category_en?.trim() || '',
                icon: item.icon?.trim() || '⚙️',
                items: Array.from(new Set(item.items || [])),
                sort_order: index + 1,
            }))

            const result = await saveTechStackAction({
                items: normalized,
                initialIds: initialStack.map((row) => row.id),
            })
            if (!result.ok) throw new Error(result.error || 'Save failed')

            setStatus({ type: 'success', text: t('admin.success') })
            router.refresh()
        } catch (error) {
            const msg = error instanceof Error ? error.message : ''
            setStatus({
                type: 'error',
                text: `${t('admin.error')}${msg ? `: ${msg}` : ''}`,
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                    {locale === 'en' ? `${techStack.length} groups` : `${techStack.length} หมวด`}
                </span>
                <button
                    type="button"
                    onClick={addCategory}
                    className="admin-button admin-button-secondary text-xs"
                >
                    <PlusIcon className="w-4 h-4" />
                    <span>{t('admin.add_category')}</span>
                </button>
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

            <div className="grid md:grid-cols-2 gap-4">
                {techStack.map((category, index) => (
                    <div
                        key={category._localKey}
                        className="p-4 sm:p-5 bg-white/[0.025] border border-white/10 rounded-2xl space-y-3.5"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-xs font-bold text-violet-300 min-w-0">
                                <span className="w-6 h-6 rounded-md bg-violet-500/15 border border-violet-400/25 flex items-center justify-center tabular-nums shrink-0">
                                    {index + 1}
                                </span>
                                <span className="truncate text-white">
                                    {category.category || (locale === 'en' ? 'New Group' : 'หมวดใหม่')}
                                </span>
                            </span>

                            {techStack.length > 1 && (
                                <div className="flex items-center gap-1.5 shrink-0">
                                    {pendingDeleteKey === category._localKey ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => confirmRemoveCategory(category._localKey)}
                                                className="min-h-[30px] px-2.5 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors cursor-pointer"
                                            >
                                                {locale === 'en' ? 'Confirm' : 'ยืนยัน'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPendingDeleteKey(null)}
                                                className="min-h-[30px] px-2.5 rounded-lg bg-white/10 text-slate-200 text-xs font-semibold hover:bg-white/15 transition-colors cursor-pointer"
                                            >
                                                {locale === 'en' ? 'Cancel' : 'ยกเลิก'}
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setPendingDeleteKey(category._localKey)}
                                            aria-label={locale === 'en' ? 'Remove group' : 'ลบหมวด'}
                                            className="min-h-[30px] px-2 rounded-lg bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 inline-flex items-center transition-colors cursor-pointer"
                                        >
                                            <TrashIcon className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-5 gap-2.5">
                            <div>
                                <label htmlFor={`tech-icon-${category._localKey}`} className="admin-label">
                                    Icon
                                </label>
                                <input
                                    id={`tech-icon-${category._localKey}`}
                                    type="text"
                                    value={category.icon || ''}
                                    onChange={(e) => handleChange(category._localKey, 'icon', e.target.value)}
                                    className="admin-input text-center text-base px-1"
                                    placeholder="🎨"
                                />
                            </div>
                            <div className="col-span-2">
                                <label htmlFor={`tech-cat-th-${category._localKey}`} className="admin-label">
                                    TH *
                                </label>
                                <input
                                    id={`tech-cat-th-${category._localKey}`}
                                    type="text"
                                    value={category.category || ''}
                                    onChange={(e) => handleChange(category._localKey, 'category', e.target.value)}
                                    className="admin-input"
                                    placeholder="Frontend"
                                    required
                                />
                            </div>
                            <div className="col-span-2">
                                <label htmlFor={`tech-cat-en-${category._localKey}`} className="admin-label">
                                    EN
                                </label>
                                <input
                                    id={`tech-cat-en-${category._localKey}`}
                                    type="text"
                                    value={category.category_en || ''}
                                    onChange={(e) => handleChange(category._localKey, 'category_en', e.target.value)}
                                    className="admin-input"
                                    placeholder="Frontend"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor={`tech-items-${category._localKey}`} className="admin-label">
                                {locale === 'en' ? 'Items (comma separated)' : 'รายการ (คั่นด้วย ,)'}
                            </label>
                            <input
                                id={`tech-items-${category._localKey}`}
                                type="text"
                                value={category.items?.join(', ') || ''}
                                onChange={(e) => handleItemsChange(category._localKey, e.target.value)}
                                className="admin-input"
                                placeholder="Next.js, TypeScript, Supabase"
                            />
                            {(category.items || []).length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-2.5">
                                    {category.items?.map((chip) => (
                                        <span
                                            key={chip}
                                            className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[11px] font-medium text-slate-300"
                                        >
                                            {chip}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="admin-sticky-bar">
                <span className="text-xs text-[var(--text-muted)] truncate">
                    {status
                        ? status.text
                        : locale === 'en' ? `${techStack.length} groups ready` : `ทั้งหมด ${techStack.length} หมวด`}
                </span>
                <button type="submit" disabled={saving} className="admin-button shrink-0 min-w-[140px]">
                    {saving ? t('admin.loading') : t('admin.save_all')}
                </button>
            </div>
        </form>
    )
}
