-- ============================================================
-- Portfolio Work Experience Migration (NDA-Safe Seed Included)
-- Run once in Supabase SQL Editor
-- ============================================================

create table if not exists public.portfolio_experiences (
    id uuid primary key default gen_random_uuid(),
    company text not null,
    company_en text,
    role text not null,
    role_en text,
    employment_type text not null default 'full_time',
    location text,
    location_en text,
    start_date date not null,
    end_date date,
    is_current boolean not null default false,
    summary text,
    summary_en text,
    highlights text[] not null default '{}'::text[],
    highlights_en text[] not null default '{}'::text[],
    tech_used text[] not null default '{}'::text[],
    sort_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

do $$
begin
    if not exists (
        select 1
        from pg_constraint
        where conname = 'portfolio_experiences_employment_type_check'
    ) then
        alter table public.portfolio_experiences
        add constraint portfolio_experiences_employment_type_check
        check (employment_type in ('full_time', 'contract', 'freelance', 'founder', 'internship'));
    end if;
end $$;

create index if not exists idx_portfolio_experiences_sort
    on public.portfolio_experiences (sort_order asc, start_date desc);

alter table public.portfolio_experiences enable row level security;

drop policy if exists "Allow public read experiences" on public.portfolio_experiences;
create policy "Allow public read experiences"
    on public.portfolio_experiences
    for select
    to anon, authenticated
    using (true);

drop policy if exists "Allow write experiences" on public.portfolio_experiences;
create policy "Allow write experiences"
    on public.portfolio_experiences
    for all
    to anon, authenticated
    using (true)
    with check (true);

-- Seed initial NDA-safe career history only when table is empty
insert into public.portfolio_experiences (
    company,
    company_en,
    role,
    role_en,
    employment_type,
    location,
    location_en,
    start_date,
    end_date,
    is_current,
    summary,
    summary_en,
    highlights,
    highlights_en,
    tech_used,
    sort_order
)
select * from (
    values
    (
        'กลุ่มธุรกิจคลินิกศัลยกรรมและสุขภาพ (สงวนชื่อองค์กร)',
        'Healthcare & Aesthetic Clinic Group (Confidential)',
        'IT Support & Digital Marketing Systems',
        'IT Operations & Marketing Data Specialist',
        'full_time',
        'กรุงเทพมหานคร',
        'Bangkok, Thailand',
        date '2026-06-08',
        null::date,
        true,
        'ดูแลระบบ IT, เว็บไซต์ 5 ระบบ และวางศูนย์ข้อมูลการตลาดเชื่อม AI วิเคราะห์ยอดขายจริง',
        'Lead IT operations, 5 production web systems, and a Supabase + AI marketing data pipeline.',
        array[
            'IT & Infra: ดูแลอุปกรณ์และระบบประชุม, จัดการสิทธิ์ Google/Microsoft, ตั้งค่า Cloudflare และ Backup บน NAS',
            'Web & App (5 ระบบ): ดูแลเว็บ PHP/Laravel 3 เว็บ, WordPress 1 เว็บ และเว็บแอปพนักงาน 1 ระบบ',
            'Marketing Data: รวมข้อมูลโฆษณาและ Pixel จาก Meta, TikTok, Google และเว็บ เข้าศูนย์กลางที่ Supabase',
            'AI & ยอดขายจริง: เชื่อม Claude AI ให้ผู้บริหารวิเคราะห์โฆษณาและกระทบยอดขายจริง (MCS) เพื่อต่อยอด Content'
        ],
        array[
            'IT & Infra: Manage endpoints, meetings, Google/Microsoft permissions, Cloudflare, and NAS backups.',
            'Web & App (5 Systems): Maintain 3 PHP/Laravel sites, 1 WordPress site, and 1 internal staff app.',
            'Marketing Data: Centralize Meta, TikTok, Google Ads, website, and Pixel data into Supabase.',
            'AI & Attribution: Connect Claude AI to reconcile Meta Ads leads with MCS sales and guide content.'
        ],
        array[
            'PHP / Laravel', 'WordPress', 'Supabase', 'Claude AI', 'Cloudflare',
            'NAS & Backup', 'Google / M365', 'Meta / TikTok / Google Ads'
        ],
        1
    ),
    (
        'งานอิสระ & ที่ปรึกษาระบบธุรกิจ',
        'Independent Systems & Automation Consultant',
        'Full-stack & Automation Developer',
        'Full-stack & Automation Developer',
        'freelance',
        'ประเทศไทย (Remote / On-site)',
        'Thailand (Remote / On-site)',
        date '2024-01-01',
        null::date,
        true,
        'พัฒนาเว็บแอป แดชบอร์ด AI Chat Agent และระบบอัตโนมัติให้ SME ลดงานซ้ำและดูข้อมูลเรียลไทม์',
        'Build web apps, dashboards, AI chat agents, and automations helping SMEs cut manual work.',
        array[
            'ระบบสั่งซื้อและสต็อกพร้อม AI แจ้งเตือนสรุปยอด — ลดเวลาตรวจสต็อก 50%',
            'ระบบเฝ้าระวังเซิร์ฟเวอร์ 24/7 แจ้งเตือนผ่าน LINE — รักษา Uptime 99.9% ลดเวลาแก้ปัญหา 70%',
            'พัฒนา AI Chat Agent และเชื่อม API/Webhook ด้วย Next.js, Supabase, n8n และ Google Sheets'
        ],
        array[
            'AI-assisted order & stock app with automated sales alerts — 50% faster inventory checks.',
            '24/7 proactive server monitor with LINE alerts — 99.9% uptime and 70% faster incident response.',
            'Built AI Chat Agents and API/Webhook automations with Next.js, Supabase, n8n, and Google Sheets.'
        ],
        array['Next.js', 'TypeScript', 'Supabase', 'n8n', 'LINE API', 'OpenAI', 'Webhook'],
        2
    ),
    (
        'ธนาคารไทยพาณิชย์ (SCB)',
        'Siam Commercial Bank (SCB)',
        'Financial Consultant (ที่ปรึกษาทางการเงิน)',
        'Financial Consultant & Business Operations',
        'full_time',
        'ประเทศไทย',
        'Thailand',
        date '2018-01-01',
        date '2023-12-31',
        false,
        'ประสบการณ์ 5 ปีในสายงานที่ปรึกษาการเงินและธุรกิจธนาคาร เชี่ยวชาญการวิเคราะห์ลูกค้า มาตรฐานข้อมูล และกระบวนการองค์กร',
        '5+ years in banking and financial advisory, building expertise in client analysis, compliance standards, and enterprise workflows.',
        array[
            'วิเคราะห์ความต้องการลูกค้า จัดทำข้อเสนอทางการเงิน และประเมินความเสี่ยงภายใต้ข้อกำหนดด้านกฎระเบียบ',
            'ต่อยอดมุมมองธุรกิจและข้อมูลลูกค้ามาวิเคราะห์จุดคอขวดเพื่อออกแบบระบบอัตโนมัติที่ใช้งานได้จริง'
        ],
        array[
            'Analyzed client needs, prepared tailored financial proposals, and evaluated risk under regulatory compliance.',
            'Applied enterprise banking and customer insight to spot bottlenecks and design practical automation systems.'
        ],
        array['Financial Advisory', 'Business Analysis', 'Risk & Compliance'],
        3
    )
) as seed(
    company, company_en, role, role_en, employment_type, location, location_en,
    start_date, end_date, is_current, summary, summary_en, highlights, highlights_en, tech_used, sort_order
)
where not exists (select 1 from public.portfolio_experiences limit 1);
