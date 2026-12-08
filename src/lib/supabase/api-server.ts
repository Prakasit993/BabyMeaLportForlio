import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { createClient as createServerClient } from '@/lib/supabase/server'

/**
 * Uses SUPABASE_SERVICE_ROLE_KEY on the server when configured;
 * falls back to the standard cookie-based SSR client otherwise.
 */
export async function createServerSupabaseForApi() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (url && serviceRoleKey) {
        return createSupabaseClient(url, serviceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        })
    }

    return createServerClient()
}
