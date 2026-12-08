import { NextRequest, NextResponse } from 'next/server'

function getAllowedStorageHost(): string | null {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!supabaseUrl) return null
    try {
        return new URL(supabaseUrl).hostname
    } catch {
        return null
    }
}

function sanitizeAsciiFilename(name: string): string {
    const cleaned = name
        .replace(/[^\x20-\x7E]/g, '_')
        .replace(/["\\/;]/g, '_')
        .trim()
    return cleaned || 'download'
}

export async function GET(request: NextRequest) {
    const rawUrl = request.nextUrl.searchParams.get('url')?.trim()
    const requestedFilename = request.nextUrl.searchParams.get('filename')?.trim()

    if (!rawUrl) {
        return NextResponse.json({ error: 'Missing file URL' }, { status: 400 })
    }

    const allowedHost = getAllowedStorageHost()
    if (!allowedHost) {
        return NextResponse.json({ error: 'Storage host not configured' }, { status: 500 })
    }

    let parsedUrl: URL
    try {
        parsedUrl = new URL(rawUrl)
    } catch {
        return NextResponse.json({ error: 'Invalid file URL' }, { status: 400 })
    }

    // Strict SSRF protection: only allow public objects from this project's Supabase host
    if (
        parsedUrl.protocol !== 'https:' ||
        parsedUrl.hostname !== allowedHost ||
        !parsedUrl.pathname.startsWith('/storage/v1/object/public/')
    ) {
        return NextResponse.json({ error: 'File source not allowed' }, { status: 403 })
    }

    try {
        const upstream = await fetch(parsedUrl.toString(), {
            cache: 'no-store',
        })

        if (!upstream.ok || !upstream.body) {
            return NextResponse.json(
                { error: 'Unable to retrieve file from storage' },
                { status: upstream.status === 404 ? 404 : 502 }
            )
        }

        const pathBasename = decodeURIComponent(
            parsedUrl.pathname.split('/').pop() || 'document'
        )
        const finalFilename = (requestedFilename || pathBasename).replace(/[\r\n]/g, '')
        const asciiFallback = sanitizeAsciiFilename(finalFilename)
        const encodedUtf8 = encodeURIComponent(finalFilename)
        const contentType =
            upstream.headers.get('content-type') || 'application/octet-stream'

        const headers = new Headers({
            'Content-Type': contentType,
            'Content-Disposition': `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodedUtf8}`,
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'private, max-age=300',
        })

        const contentLength = upstream.headers.get('content-length')
        if (contentLength) {
            headers.set('Content-Length', contentLength)
        }

        return new NextResponse(upstream.body, {
            status: 200,
            headers,
        })
    } catch (error) {
        console.error('Download proxy error:', error)
        return NextResponse.json({ error: 'Download failed' }, { status: 502 })
    }
}
