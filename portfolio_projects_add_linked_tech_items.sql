alter table public.portfolio_projects
add column if not exists linked_tech_items text[] default '{}'::text[];

update public.portfolio_projects
set linked_tech_items = '{}'::text[]
where linked_tech_items is null;
