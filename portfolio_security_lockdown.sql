-- =========================================================================
-- Portfolio Security Lockdown Migration (Owner-Only Server Writes)
--
-- IMPORTANT SETUP ORDER:
-- 1. First add SUPABASE_SERVICE_ROLE_KEY to BOTH `.env.local` and Vercel
--    Environment Variables, then redeploy / restart Next.js.
-- 2. After confirming SUPABASE_SERVICE_ROLE_KEY is active in your server env,
--    run this SQL file once in Supabase SQL Editor.
--
-- Effect:
-- - All Admin writes, uploads, audit logs, passkeys, and inbox reads/updates
--   run exclusively through Next.js Server Actions / API Routes authenticated
--   by your owner JWT session (`getAdminSession()`) + `service_role`.
-- - Direct public `anon` / client-key requests to Supabase can NO LONGER
--   modify portfolio content, upload files, or read private audit/inbox rows.
-- =========================================================================

-- 1. Core Portfolio Content: Public READ only, NO anon/client WRITE
alter table if exists public.portfolio_profile enable row level security;
drop policy if exists "Allow write profile" on public.portfolio_profile;
drop policy if exists "Allow anon write profile" on public.portfolio_profile;
drop policy if exists "Allow public write profile" on public.portfolio_profile;
drop policy if exists "Enable insert for anon" on public.portfolio_profile;
drop policy if exists "Enable update for anon" on public.portfolio_profile;
drop policy if exists "Enable delete for anon" on public.portfolio_profile;
drop policy if exists "Allow public read profile" on public.portfolio_profile;
create policy "Allow public read profile"
    on public.portfolio_profile
    for select
    to anon, authenticated
    using (true);

alter table if exists public.portfolio_projects enable row level security;
drop policy if exists "Allow write projects" on public.portfolio_projects;
drop policy if exists "Allow anon write projects" on public.portfolio_projects;
drop policy if exists "Allow public write projects" on public.portfolio_projects;
drop policy if exists "Enable insert for anon" on public.portfolio_projects;
drop policy if exists "Enable update for anon" on public.portfolio_projects;
drop policy if exists "Enable delete for anon" on public.portfolio_projects;
drop policy if exists "Allow public read projects" on public.portfolio_projects;
create policy "Allow public read projects"
    on public.portfolio_projects
    for select
    to anon, authenticated
    using (true);

alter table if exists public.portfolio_tech_stack enable row level security;
drop policy if exists "Allow write tech stack" on public.portfolio_tech_stack;
drop policy if exists "Allow anon write tech stack" on public.portfolio_tech_stack;
drop policy if exists "Allow public write tech stack" on public.portfolio_tech_stack;
drop policy if exists "Enable insert for anon" on public.portfolio_tech_stack;
drop policy if exists "Enable update for anon" on public.portfolio_tech_stack;
drop policy if exists "Enable delete for anon" on public.portfolio_tech_stack;
drop policy if exists "Allow public read tech stack" on public.portfolio_tech_stack;
create policy "Allow public read tech stack"
    on public.portfolio_tech_stack
    for select
    to anon, authenticated
    using (true);

alter table if exists public.portfolio_experiences enable row level security;
drop policy if exists "Allow write experiences" on public.portfolio_experiences;
drop policy if exists "Allow public read experiences" on public.portfolio_experiences;
create policy "Allow public read experiences"
    on public.portfolio_experiences
    for select
    to anon, authenticated
    using (true);

-- 2. Inquiries Inbox: Public can ONLY INSERT (contact form). Admin server reads/updates/deletes.
alter table if exists public.portfolio_inquiries enable row level security;
drop policy if exists "Allow select inquiries" on public.portfolio_inquiries;
drop policy if exists "Allow update inquiries" on public.portfolio_inquiries;
drop policy if exists "Allow delete inquiries" on public.portfolio_inquiries;
drop policy if exists "Allow public insert inquiries" on public.portfolio_inquiries;
create policy "Allow public insert inquiries"
    on public.portfolio_inquiries
    for insert
    to anon, authenticated
    with check (true);

-- 3. Audit Logs & Passkeys: 100% private to service_role (zero anon access)
alter table if exists public.portfolio_audit_logs enable row level security;
drop policy if exists "Allow public read audit logs" on public.portfolio_audit_logs;
drop policy if exists "Allow public insert audit logs" on public.portfolio_audit_logs;
drop policy if exists "Allow write audit logs" on public.portfolio_audit_logs;

alter table if exists public.portfolio_passkeys enable row level security;
drop policy if exists "Allow public read passkeys" on public.portfolio_passkeys;
drop policy if exists "Allow public write passkeys" on public.portfolio_passkeys;
drop policy if exists "Users can view own passkeys" on public.portfolio_passkeys;
drop policy if exists "Users can manage own passkeys" on public.portfolio_passkeys;

-- Allow JWT owner email passkeys without requiring a Supabase Auth user_id
do $$
begin
    if exists (
        select 1 from information_schema.tables
        where table_schema = 'public' and table_name = 'portfolio_passkeys'
    ) then
        alter table public.portfolio_passkeys alter column user_id drop not null;
        if not exists (
            select 1 from information_schema.columns
            where table_schema = 'public'
              and table_name = 'portfolio_passkeys'
              and column_name = 'user_email'
        ) then
            alter table public.portfolio_passkeys add column user_email text;
        end if;
    end if;
end $$;

-- 4. Storage bucket `portfolio`: Public READ only, server-only upload/modify
drop policy if exists "Allow public upload" on storage.objects;
drop policy if exists "Allow anon upload portfolio" on storage.objects;
drop policy if exists "Allow public update portfolio" on storage.objects;
drop policy if exists "Allow public delete portfolio" on storage.objects;
drop policy if exists "Public Access" on storage.objects;
create policy "Public read portfolio bucket"
    on storage.objects
    for select
    to anon, authenticated
    using (bucket_id = 'portfolio');
