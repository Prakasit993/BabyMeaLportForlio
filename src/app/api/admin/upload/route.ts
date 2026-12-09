import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth-actions'
import { createServerSupabaseForApi } from '@/lib/supabase/api-server'

type UploadPurpose = 'avatar' | 'resume' | 'document' | 'project_image' | 'project_video'

interface PurposeRule {
    maxBytes: number
    folder: string
    allowedExts: Set<string>
    mimePrefix?: string
}

const PURPOSE_RULES: Record<UploadPurpose, PurposeRule> = {
    avatar: {
        maxBytes: 2 * 1024 * 1024, // 2 MB
        folder: '',
        allowedExts: new Set(['png', 'jpg', 'jpeg', 'webp', 'gif']),
        mimePrefix: 'image/',
    },
    project_image: {
        maxBytes: 5 * 1024 * 1024, // 5 MB
        folder: '',
        allowedExts: new Set(['png', 'jpg', 'jpeg', 'webp', 'gif']),
        mimePrefix: 'image/',
    },
    project_video: {
        maxBytes: 25 * 1024 * 1024, // 25 MB
        folder: '',
        allowedExts: new Set(['mp4', 'webm', 'mov', 'm4v']),
        mimePrefix: 'video/',
    },
    resume: {
        maxBytes: 10 * 1024 * 1024, // 10 MB
        folder: 'documents/',
        allowedExts: new Set(['pdf', 'doc', 'docx']),
    },
    document: {
        maxBytes: 10 * 1024 * 1024, // 10 MB
        folder: 'documents/',
        allowedExts: new Set([
            'pdf',
            'doc',
            'docx',
            'ppt',
            'pptx',
            'xls',
            'xlsx',
            'zip',
            'png',
            'jpg',
            'jpeg',
            'webp',
        ]),
    },
}

function isValidPurpose(value: string): value is UploadPurpose {
    return Object.prototype.hasOwnProperty.call(PURPOSE_RULES, value)
}

export async function POST(request: NextRequest) {
    const session = await getAdminSession()
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const formData = await request.formData()
        const file = formData.get('file')
        const rawPurpose = String(formData.get('purpose') || '').trim()

        if (!isValidPurpose(rawPurpose)) {
            return NextResponse.json({ error: 'Invalid upload purpose' }, { status: 400 })
        }

        if (!(file instanceof File) || file.size === 0) {
            return NextResponse.json({ error: 'Missing file' }, { status: 400 })
        }

        const rule = PURPOSE_RULES[rawPurpose]

        if (rule.mimePrefix && !file.type.startsWith(rule.mimePrefix)) {
            return NextResponse.json({ error: 'Unsupported media type' }, { status: 400 })
        }

        if (file.size > rule.maxBytes) {
            return NextResponse.json(
                { error: `File exceeds limit (${Math.round(rule.maxBytes / (1024 * 1024))} MB)` },
                { status: 400 }
            )
        }

        const ext = file.name.split('.').pop()?.toLowerCase() || ''
        if (!rule.allowedExts.has(ext)) {
            return NextResponse.json({ error: 'File extension not allowed' }, { status: 400 })
        }

        const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        const storagePath = `${rule.folder}${rawPurpose}-${uniqueSuffix}.${ext}`

        const supabase = await createServerSupabaseForApi()
        const buffer = Buffer.from(await file.arrayBuffer())

        const { error: uploadError } = await supabase.storage
            .from('portfolio')
            .upload(storagePath, buffer, {
                contentType: file.type || 'application/octet-stream',
                upsert: true,
            })

        if (uploadError) {
            return NextResponse.json({ error: uploadError.message }, { status: 500 })
        }

        const {
            data: { publicUrl },
        } = supabase.storage.from('portfolio').getPublicUrl(storagePath)

        return NextResponse.json({
            publicUrl,
            fileName: file.name,
            fileSize: file.size,
        })
    } catch (error) {
        const msg = error instanceof Error ? error.message : 'Upload failed'
        return NextResponse.json({ error: msg }, { status: 500 })
    }
}
