-- =========================================================================
-- Portfolio Security Lockdown Migration (Owner-Only Server Writes, Idempotent)
--
-- IMPORTANT SETUP ORDER:
-- 1. First add SUPABASE_SERVICE_ROLE_KEY to BOTH `.env.local` and Vercel
--    Environment Variables, then redeploy / restart Next.js.
-- 2. Run this entire SQL file once in Supabase SQL Editor.
--    (Safe to re-run multiple times.)
-- =========================================================================

-- 1. Enable RLS & clear ALL existing policies on portfolio_* tables
do $$
declare
    t text;
    p record;
begin
    foreach t in array array[
        'portfolio_profile',
        'portfolio_projects',
        'portfolio_tech_stack',
        'portfolio_experiences',
        'portfolio_inquiries',
        'portfolio_audit_logs',
        'portfolio_passkeys'
    ]
    loop
        if exists (
            select 1 from information_schema.tables
            where table_schema = 'public' and table_name = t
        ) then
            execute format('alter table public.%I enable row level security', t);
            for p in
                select policyname
                from pg_policies
                where schemaname = 'public' and tablename = t
            loop
                execute format('drop policy if exists %I on public.%I', p.policyname, t);
            end loop;
        end if;
    end loop;
end $$;

-- 2. Public READ-only policies for portfolio showcase tables (NO anon/client write)
create policy "Allow public read profile"
    on public.portfolio_profile
    for select
    to anon, authenticated
    using (true);

create policy "Allow public read projects"
    on public.portfolio_projects
    for select
    to anon, authenticated
    using (true);

create policy "Allow public read tech stack"
    on public.portfolio_tech_stack
    for select
    to anon, authenticated
    using (true);

create policy "Allow public read experiences"
    on public.portfolio_experiences
    for select
    to anon, authenticated
    using (true);

-- 3. Inquiries Inbox: Public can ONLY INSERT via contact form (server reads/updates/deletes)
create policy "Allow public insert inquiries"
    on public.portfolio_inquiries
    for insert
    to anon, authenticated
    with check (true);

-- 4. Allow JWT owner-email passkeys without requiring a Supabase Auth user_id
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

-- 5. Storage bucket `portfolio`: Drop old/existing portfolio storage policies, allow public READ only
do $$
declare
    p record;
begin
    for p in
        select policyname
        from pg_policies
        where schemaname = 'storage'
          and tablename = 'objects'
          and (
              coalesce(qual, '') ilike '%portfolio%'
              or coalesce(with_check, '') ilike '%portfolio%'
              or policyname in ('Public read portfolio bucket', 'Public Access', 'Allow public upload')
          )
    loop
        execute format('drop policy if exists %I on storage.objects', p.policyname);
    end loop;
end $$;

drop policy if exists "Public read portfolio bucket" on storage.objects;
create policy "Public read portfolio bucket"
    on storage.objects
    for select
    to anon, authenticated
    using (bucket_id = 'portfolio');
