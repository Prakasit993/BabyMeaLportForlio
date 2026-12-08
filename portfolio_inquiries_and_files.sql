-- ============================================================
-- Portfolio Inquiries & File Attachments Migration
-- Run once in Supabase SQL Editor
-- ============================================================

create table if not exists public.portfolio_inquiries (
    id uuid primary key default gen_random_uuid(),
    sender_name text not null,
    sender_email text not null,
    contact_channel text,
    project_type text not null default 'general',
    message text not null,
    attachment_url text,
    attachment_name text,
    attachment_size bigint,
    status text not null default 'new',
    created_at timestamptz not null default now()
);

do $$
begin
    if not exists (
        select 1
        from pg_constraint
        where conname = 'portfolio_inquiries_status_check'
    ) then
        alter table public.portfolio_inquiries
        add constraint portfolio_inquiries_status_check
        check (status in ('new', 'read', 'replied'));
    end if;
end $$;

create index if not exists idx_portfolio_inquiries_created_at
    on public.portfolio_inquiries (created_at desc);

create index if not exists idx_portfolio_inquiries_status
    on public.portfolio_inquiries (status);

alter table public.portfolio_inquiries enable row level security;

-- Allow public visitors to submit inquiries from the portfolio form
drop policy if exists "Allow public insert inquiries" on public.portfolio_inquiries;
create policy "Allow public insert inquiries"
    on public.portfolio_inquiries
    for insert
    to anon, authenticated
    with check (true);

-- Note: Admin dashboard reads/updates/deletes through authenticated API routes
-- backed by JWT admin session (`getAdminSession()`).
-- If you use the anon key without SUPABASE_SERVICE_ROLE_KEY, enable the policies below
-- OR add SUPABASE_SERVICE_ROLE_KEY to .env.local for strict server-only access:
drop policy if exists "Allow select inquiries" on public.portfolio_inquiries;
create policy "Allow select inquiries"
    on public.portfolio_inquiries
    for select
    to anon, authenticated
    using (true);

drop policy if exists "Allow update inquiries" on public.portfolio_inquiries;
create policy "Allow update inquiries"
    on public.portfolio_inquiries
    for update
    to anon, authenticated
    using (true);

drop policy if exists "Allow delete inquiries" on public.portfolio_inquiries;
create policy "Allow delete inquiries"
    on public.portfolio_inquiries
    for delete
    to anon, authenticated
    using (true);
