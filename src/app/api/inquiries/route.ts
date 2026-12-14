import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth-actions'
import { createServerSupabaseForApi } from '@/lib/supabase/api-server'
import {
    buildPrivateAttachmentRef,
    INQUIRY_PRIVATE_BUCKET,
    parseInquiryAttachmentRef,
} from '@/lib/retention'
import type { InquiryStatus } from '@/lib/types'

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024 // 10 MB
const ALLOWED_EXTENSIONS = new Set([
    'pdf',
    'png',
    'jpg',
    'jpeg',
    'webp',
    'doc',
    'docx',
    'xls',
    'xlsx',
    'ppt',
    'pptx',
    'txt',
    'csv',
    'zip',
])

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const VALID_STATUSES: InquiryStatus[] = ['new', 'read', 'replied']

function isMissingTableError(message?: string): boolean {
    if (!message) return false
    const lower = message.toLowerCase()
    return (
        lower.includes('portfolio_inquiries') &&
        (lower.includes('does not exist') ||
            lower.includes('schema cache') ||
            lower.includes('could not find the table'))
    )
}

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData()

        // Honeypot field for basic spam bot filtering
        const honeypot = String(formData.get('website') || '').trim()
        if (honeypot) {
            return NextResponse.json({ success: true })
        }

        const senderName = String(formData.get('sender_name') || '').trim()
        const senderEmail = String(formData.get('sender_email') || '').trim()
        const contactChannel = String(formData.get('contact_channel') || '').trim()
        const projectType = String(formData.get('project_type') || 'general').trim()
        const message = String(formData.get('message') || '').trim()

        if (senderName.length < 2 || senderName.length > 120) {
            return NextResponse.json(
                { error: 'กรุณากรอกชื่อผู้ติดต่อ (2–120 ตัวอักษร)' },
                { status: 400 }
            )
        }

        if (!EMAIL_REGEX.test(senderEmail)) {
            return NextResponse.json(
                { error: 'กรุณากรอกอีเมลให้ถูกต้อง' },
                { status: 400 }
            )
        }

        if (message.length < 5 || message.length > 3000) {
            return NextResponse.json(
                { error: 'กรุณากรอกรายละเอียดข้อความอย่างน้อย 5 ตัวอักษร' },
                { status: 400 }
            )
        }

        const supabase = await createServerSupabaseForApi()

        let attachmentUrl: string | null = null
        let attachmentName: string | null = null
        let attachmentSize: number | null = null
        let uploadedPrivatePath: string | null = null

        const rawAttachment = formData.get('attachment')
        if (rawAttachment instanceof File && rawAttachment.size > 0) {
            if (rawAttachment.size > MAX_ATTACHMENT_BYTES) {
                return NextResponse.json(
                    { error: 'ขนาดไฟล์แนบต้องไม่เกิน 10 MB' },
                    { status: 400 }
                )
            }

            const ext = rawAttachment.name.split('.').pop()?.toLowerCase() || ''
            if (!ALLOWED_EXTENSIONS.has(ext)) {
                return NextResponse.json(
                    { error: 'ชนิดไฟล์ไม่รองรับ (รองรับ PDF, รูปภาพ, Office, CSV, TXT, ZIP)' },
                    { status: 400 }
                )
            }

            const storagePath = `inquiry-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 8)}.${ext}`

            const arrayBuffer = await rawAttachment.arrayBuffer()
            const { error: uploadError } = await supabase.storage
                .from(INQUIRY_PRIVATE_BUCKET)
                .upload(storagePath, Buffer.from(arrayBuffer), {
                    contentType: rawAttachment.type || 'application/octet-stream',
                    upsert: false,
                })

            if (uploadError) {
                console.error('Inquiry attachment upload failed:', uploadError)
                return NextResponse.json(
                    {
                        error: `อัปโหลดไฟล์แนบไม่สำเร็จ: ${uploadError.message}`,
                        code: 'storage_error',
                    },
                    { status: 500 }
                )
            }

            uploadedPrivatePath = storagePath
            attachmentUrl = buildPrivateAttachmentRef(storagePath)
            attachmentName = rawAttachment.name
            attachmentSize = rawAttachment.size
        }

        const payload = {
            sender_name: senderName,
            sender_email: senderEmail,
            contact_channel: contactChannel || null,
            project_type: projectType || 'general',
            message,
            attachment_url: attachmentUrl,
            attachment_name: attachmentName,
            attachment_size: attachmentSize,
            status: 'new' as const,
        }

        const { data: inserted, error: insertError } = await supabase
            .from('portfolio_inquiries')
            .insert([payload])
            .select()
            .single()

        if (insertError) {
            console.error('Inquiry insert error:', insertError)
            if (uploadedPrivatePath) {
                await supabase.storage
                    .from(INQUIRY_PRIVATE_BUCKET)
                    .remove([uploadedPrivatePath])
                    .catch((err) => console.error('Failed to roll back inquiry upload:', err))
            }
            if (isMissingTableError(insertError.message)) {
                return NextResponse.json(
                    {
                        error: 'ระบบฐานข้อมูลกล่องข้อความยังไม่ได้ตั้งค่า (กรุณารันไฟล์ portfolio_inquiries_and_files.sql)',
                        code: 'schema_missing',
                    },
                    { status: 503 }
                )
            }

            return NextResponse.json(
                { error: insertError.message || 'ไม่สามารถบันทึกข้อความได้' },
                { status: 500 }
            )
        }

        // Optional automation webhook (e.g. n8n / Slack / Discord / LINE alert)
        const webhookUrl = process.env.INQUIRY_WEBHOOK_URL?.trim()
        if (webhookUrl) {
            fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event: 'portfolio_inquiry_created',
                    inquiry: inserted,
                }),
            }).catch((err) => console.error('Inquiry webhook failed:', err))
        }

        return NextResponse.json({ success: true, inquiry: inserted }, { status: 201 })
    } catch (error) {
        console.error('POST /api/inquiries error:', error)
        return NextResponse.json(
            { error: 'เกิดข้อผิดพลาดในการส่งข้อความ กรุณาลองใหม่อีกครั้ง' },
            { status: 500 }
        )
    }
}

export async function GET() {
    const session = await getAdminSession()
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const supabase = await createServerSupabaseForApi()
        const { data, error } = await supabase
            .from('portfolio_inquiries')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(100)

        if (error) {
            if (isMissingTableError(error.message)) {
                return NextResponse.json({ inquiries: [], schemaMissing: true })
            }
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ inquiries: data || [], schemaMissing: false })
    } catch (error) {
        console.error('GET /api/inquiries error:', error)
        return NextResponse.json({ error: 'Failed to load inquiries' }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    const session = await getAdminSession()
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = (await request.json()) as { id?: string; status?: InquiryStatus }
        if (!body.id || !body.status || !VALID_STATUSES.includes(body.status)) {
            return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
        }

        const supabase = await createServerSupabaseForApi()
        const { data, error } = await supabase
            .from('portfolio_inquiries')
            .update({ status: body.status })
            .eq('id', body.id)
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ inquiry: data })
    } catch (error) {
        console.error('PATCH /api/inquiries error:', error)
        return NextResponse.json({ error: 'Failed to update inquiry' }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    const session = await getAdminSession()
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const id = request.nextUrl.searchParams.get('id')?.trim()
        if (!id) {
            return NextResponse.json({ error: 'Missing inquiry id' }, { status: 400 })
        }

        const supabase = await createServerSupabaseForApi()
        const { data: deleted, error } = await supabase
            .from('portfolio_inquiries')
            .delete()
            .eq('id', id)
            .select('attachment_url')
            .maybeSingle()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        // Remove the attachment file too, so no personal files are left orphaned in Storage.
        const attachmentRef = parseInquiryAttachmentRef(deleted?.attachment_url)
        if (attachmentRef) {
            const { error: storageError } = await supabase.storage
                .from(attachmentRef.bucket)
                .remove([attachmentRef.path])
            if (storageError) {
                // Not fatal: the daily retention sweep will clean it up later.
                console.error('Inquiry attachment removal failed:', storageError)
            }
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('DELETE /api/inquiries error:', error)
        return NextResponse.json({ error: 'Failed to delete inquiry' }, { status: 500 })
    }
}
