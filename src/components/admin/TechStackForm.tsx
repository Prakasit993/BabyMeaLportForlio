'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { logAudit } from '@/lib/audit'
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

export default function TechStackForm({ techStack: initialStack, userEmail }: TechStackFormProps) {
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

            const supabase = createClient()

            const normalized = techStack.map((item, index) => ({
                id: item.id,
                category: item.category?.trim() || '',
                category_en: item.category_en?.trim() || '',
                icon: item.icon?.trim() || '⚙️',
                items: Array.from(new Set(item.items || [])),
                sort_order: index + 1,
            }))

            // Safe diff sync: upsert existing -> insert new -> delete removed (prevents wiping table on error!)
            const existingRows = normalized.filter(
                (row): row is typeof row & { id: string } =>
                    typeof row.id === 'string' && row.id.length > 0
            )
            if (existingRows.length > 0) {
                const { error: upsertError } = await supabase
                    .from('portfolio_tech_stack')
                    .upsert(existingRows, { onConflict: 'id' })
                if (upsertError) throw upsertError
            }

            const newRows = normalized
                .filter((row) => !row.id)
                .map(({ id: _unused, ...rest }) => rest)
            if (newRows.length > 0) {
                const { error: insertError } = await supabase
                    .from('portfolio_tech_stack')
                    .insert(newRows)
                if (insertError) throw insertError
            }

            const currentIds = existingRows.map((row) => row.id)
            const removedIds = initialStack
                .map((row) => row.id)
                .filter((id) => !currentIds.includes(id))

            if (removedIds.length > 0) {
                const { error: deleteError } = await supabase
                    .from('portfolio_tech_stack')
                    .delete()
                    .in('id', removedIds)
                if (deleteError) throw deleteError
            }

            await logAudit({
                action: 'UPDATE',
                tableName: 'portfolio_tech_stack',
                newData: { tech_stack: normalized },
                userEmail,
            })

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
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-white">{t('admin.tech.title')}</h2>
                <button
                    type="button"
                    onClick={addCategory}
                    className="admin-button admin-button-secondary text-sm"
                >
                    <PlusIcon className="w-4 h-4" />
                    <span>{t('admin.add_category')}</span>
                </button>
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

            <div className="space-y-5">
                {techStack.map((category, index) => (
                    <div
                        key={category._localKey}
                        className="p-6 bg-white/[0.03] border border-white/10 rounded-2xl relative"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
                                <span className="w-7 h-7 rounded-lg bg-violet-500/15 border border-violet-400/25 flex items-center justify-center tabular-nums">
                                    {index + 1}
                                </span>
                                <span>
                                    {category.category || (locale === 'en' ? 'New Category' : 'หมวดหมู่ใหม่')}
                                </span>
                            </span>

                            {techStack.length > 1 && (
                                <div className="flex items-center gap-2">
                                    {pendingDeleteKey === category._localKey ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => confirmRemoveCategory(category._localKey)}
                                                className="min-h-[38px] px-3 rounded-xl bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors cursor-pointer"
                                            >
                                                {locale === 'en' ? 'Confirm delete' : 'ยืนยันการลบ'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPendingDeleteKey(null)}
                                                className="min-h-[38px] px-3 rounded-xl bg-white/10 text-slate-200 text-xs font-semibold hover:bg-white/15 transition-colors cursor-pointer"
                                            >
                                                {locale === 'en' ? 'Cancel' : 'ยกเลิก'}
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setPendingDeleteKey(category._localKey)}
                                            className="min-h-[38px] px-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                        >
                                            <TrashIcon className="w-3.5 h-3.5" />
                                            <span>{locale === 'en' ? 'Remove' : 'ลบชุดนี้'}</span>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="grid md:grid-cols-3 gap-5 mb-5">
                            <div className="admin-grid-item">
                                <label htmlFor={`tech-icon-${category._localKey}`} className="admin-label">
                                    Icon
                                </label>
                                <input
                                    id={`tech-icon-${category._localKey}`}
                                    type="text"
                                    value={category.icon || ''}
                                    onChange={(e) => handleChange(category._localKey, 'icon', e.target.value)}
                                    className="admin-input text-center text-xl"
                                    placeholder="🎨"
                                />
                            </div>
                            <div className="md:col-span-2 admin-grid-item">
                                <label htmlFor={`tech-items-${category._localKey}`} className="admin-label">
                                    {locale === 'en' ? 'Tech Items (comma separated)' : 'รายการเทคโนโลยี (คั่นด้วย ,)'}
                                </label>
                                <input
                                    id={`tech-items-${category._localKey}`}
                                    type="text"
                                    value={category.items?.join(', ') || ''}
                                    onChange={(e) => handleItemsChange(category._localKey, e.target.value)}
                                    className="admin-input"
                                    placeholder="Next.js, TypeScript, Supabase, n8n"
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-5 pt-5 border-t border-white/[0.08]">
                            <div className="admin-grid-item">
                                <label htmlFor={`tech-cat-th-${category._localKey}`} className="admin-label">
                                    Category Name (TH) *
                                </label>
                                <input
                                    id={`tech-cat-th-${category._localKey}`}
                                    type="text"
                                    value={category.category || ''}
                                    onChange={(e) => handleChange(category._localKey, 'category', e.target.value)}
                                    className="admin-input"
                                    placeholder="เช่น Frontend & Design"
                                    required
                                />
                            </div>
                            <div className="admin-grid-item">
                                <label htmlFor={`tech-cat-en-${category._localKey}`} className="admin-label">
                                    Category Name (EN)
                                </label>
                                <input
                                    id={`tech-cat-en-${category._localKey}`}
                                    type="text"
                                    value={category.category_en || ''}
                                    onChange={(e) => handleChange(category._localKey, 'category_en', e.target.value)}
                                    className="admin-input"
                                    placeholder="e.g., Frontend & Design"
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end pt-2">
                <button type="submit" disabled={saving} className="admin-button min-w-[200px]">
                    {saving ? t('admin.loading') : t('admin.save_all')}
                </button>
            </div>
        </form>
    )
}
