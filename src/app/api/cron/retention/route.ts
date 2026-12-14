import { timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth-actions'
import { RETENTION_POLICY, runRetention } from '@/lib/retention'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

function hasValidCronSecret(request: NextRequest): boolean {
    const secret = process.env.CRON_SECRET?.trim()
    if (!secret) return false
    const header = request.headers.get('authorization') || ''
    const expected = Buffer.from(`Bearer ${secret}`)
    const received = Buffer.from(header)
    return received.length === expected.length && timingSafeEqual(received, expected)
}

async function execute(dryRun: boolean, trigger: 'cron' | 'admin') {
    try {
        const report = await runRetention({ dryRun })
        if (report.errors.length > 0) {
            console.error('Retention finished with errors:', report.errors)
        }
        return NextResponse.json(
            { policy: RETENTION_POLICY, trigger, report },
            { status: report.errors.length > 0 ? 207 : 200 }
        )
    } catch (error) {
        console.error('Retention job failed:', error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Retention job failed' },
            { status: 500 }
        )
    }
}

/**
 * GET /api/cron/retention
 * - Vercel Cron (daily): sends `Authorization: Bearer $CRON_SECRET` -> real cleanup.
 * - Logged-in admin: preview only (always dry-run), so a cross-site link can never delete data.
 */
export async function GET(request: NextRequest) {
    if (hasValidCronSecret(request)) {
        const dryRunParam = request.nextUrl.searchParams.get('dryRun')
        return execute(dryRunParam === '1' || dryRunParam === 'true', 'cron')
    }

    if (await getAdminSession()) {
        return execute(true, 'admin')
    }

    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}

/**
 * POST /api/cron/retention
 * - Logged-in admin: run the real cleanup on demand (SameSite=Lax cookie blocks cross-site POST).
 */
export async function POST(request: NextRequest) {
    const isCron = hasValidCronSecret(request)
    if (!isCron && !(await getAdminSession())) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return execute(false, isCron ? 'cron' : 'admin')
}
