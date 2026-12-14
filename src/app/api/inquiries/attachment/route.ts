import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth-actions'
import { createServerSupabaseForApi } from '@/lib/supabase/api-server'
import { parseInquiryAttachmentRef } from '@/lib/retention'

export const dynamic = 'force-dynamic'

const SAFE_INLINE_TYPES = new Set([
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'text/plain',
])

function sanitizeAsciiFilename(name: string): string {
    const cleaned = name
        .replace(/[^\x20-\x7E]/g, '_')
        .replace(/["\\/;]/g, '_')
        .trim()
    return cleaned || 'attachment'
}

/**
 * GET /api/inquiries/attachment?id=<inquiryId>&mode=download|inline
 * Admin-only endpoint that streams private inquiry attachments from Supabase Storage
 * without exposing public bucket URLs or long-lived signed tokens.
 */
export async function GET(request: NextRequest) {
    const session = await getAdminSession()
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const id = request.nextUrl.searchParams.get('id')?.trim()
    const mode = request.nextUrl.searchParams.get('mode') === 'inline' ? 'inline' : 'download'

    if (!id) {
        return NextResponse.json({ error: 'Missing inquiry id' }, { status: 400 })
    }

    try {
        const supabase = await createServerSupabaseForApi()
        const { data: inquiry, error } = await supabase
            .from('portfolio_inquiries')
            .select('attachment_url, attachment_name')
            .eq('id', id)
            .maybeSingle()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        const ref = parseInquiryAttachmentRef(inquiry?.attachment_url)
        if (!ref) {
            return NextResponse.json({ error: 'Attachment not found' }, { status: 404 })
        }

        const { data: fileBlob, error: downloadError } = await supabase.storage
            .from(ref.bucket)
            .download(ref.path)

        if (downloadError || !fileBlob) {
            console.error('Private inquiry attachment download failed:', downloadError)
            return NextResponse.json({ error: 'Unable to retrieve attachment' }, { status: 404 })
        }

        const fallbackName = ref.path.split('/').pop() || 'attachment'
        const finalFilename = (inquiry?.attachment_name || fallbackName).replace(/[\r\n]/g, '')
        const asciiFallback = sanitizeAsciiFilename(finalFilename)
        const encodedUtf8 = encodeURIComponent(finalFilename)
        const contentType = fileBlob.type || 'application/octet-stream'

        // Never render active content (HTML/SVG/unknown) inline — force download instead.
        const disposition =
            mode === 'inline' && SAFE_INLINE_TYPES.has(contentType.toLowerCase())
                ? 'inline'
                : 'attachment'

        const headers = new Headers({
            'Content-Type': contentType,
            'Content-Disposition': `${disposition}; filename="${asciiFallback}"; filename*=UTF-8''${encodedUtf8}`,
            'Content-Length': String(fileBlob.size),
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'private, no-store',
        })

        return new NextResponse(fileBlob.stream(), { status: 200, headers })
    } catch (error) {
        console.error('GET /api/inquiries/attachment error:', error)
        return NextResponse.json({ error: 'Failed to retrieve attachment' }, { status: 500 })
    }
}
