alter table public.portfolio_projects
add column if not exists category text;

update public.portfolio_projects
set category = 'web_app'
where category is null;

alter table public.portfolio_projects
alter column category set default 'web_app';

do $$
begin
    if not exists (
        select 1
        from pg_constraint
        where conname = 'portfolio_projects_category_check'
    ) then
        alter table public.portfolio_projects
        add constraint portfolio_projects_category_check
        check (category in ('web_app', 'dashboard', 'ai_agent', 'automation'));
    end if;
end $$;
