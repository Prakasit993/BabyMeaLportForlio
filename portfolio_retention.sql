-- =========================================================================
-- Portfolio Data Retention & Private Inquiry Storage (Idempotent)
--
-- Retention policy (enforced daily by Vercel Cron -> /api/cron/retention):
--   * portfolio_inquiries + attachments (`portfolio-inquiries` private bucket
--     and legacy `portfolio/inquiries/`)                                : 12 months
--   * portfolio_audit_logs                                              :  6 months
--
-- Deletion itself runs in the app (service role) because Storage files must be
-- removed through the Storage API, not by deleting rows from storage.objects.
-- =========================================================================

-- 1. Private storage bucket for contact inquiry attachments (server-only via service_role)
insert into storage.buckets (id, name, public, file_size_limit)
values ('portfolio-inquiries', 'portfolio-inquiries', false, 10485760)
on conflict (id) do update
set public = false,
    file_size_limit = 10485760;

-- 2. Indexes to keep daily retention range queries fast
create index if not exists idx_portfolio_inquiries_created_at
    on public.portfolio_inquiries (created_at desc);

do $$
begin
    if exists (
        select 1 from information_schema.tables
        where table_schema = 'public' and table_name = 'portfolio_audit_logs'
    ) then
        create index if not exists idx_portfolio_audit_logs_created_at
            on public.portfolio_audit_logs (created_at);
    end if;
end $$;

-- Preview what the next run would remove (read-only):
-- select
--     (select count(*) from public.portfolio_inquiries  where created_at < now() - interval '12 months') as inquiries_expired,
--     (select count(*) from public.portfolio_audit_logs where created_at < now() - interval '6 months')  as audit_logs_expired;
