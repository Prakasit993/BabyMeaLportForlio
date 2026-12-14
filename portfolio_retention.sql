-- =========================================================================
-- Portfolio Data Retention Support (Idempotent, safe to re-run)
--
-- Retention policy (enforced daily by Vercel Cron -> /api/cron/retention):
--   * portfolio_inquiries + attachments in storage `portfolio/inquiries/` : 12 months
--   * portfolio_audit_logs                                               :  6 months
--
-- This file only adds indexes so the daily range deletes stay fast.
-- Deletion itself runs in the app (service role) because Storage files must be
-- removed through the Storage API, not by deleting rows from storage.objects.
-- =========================================================================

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
