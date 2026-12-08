-- ============================================================
-- Tighten Copy Update for Existing Supabase Data (NDA-Safe)
-- Run once in Supabase SQL Editor to sync concise TH/EN copy
-- for both portfolio_experiences and portfolio_profile.
-- ============================================================

-- 1. Update Current Role (IT Support & Digital Marketing Systems)
update public.portfolio_experiences
set
    summary = 'ดูแลระบบ IT, เว็บไซต์ 5 ระบบ และวางศูนย์ข้อมูลการตลาดเชื่อม AI วิเคราะห์ยอดขายจริง',
    summary_en = 'Lead IT operations, 5 production web systems, and a Supabase + AI marketing data pipeline.',
    highlights = array[
        'IT & Infra: ดูแลอุปกรณ์และระบบประชุม, จัดการสิทธิ์ Google/Microsoft, ตั้งค่า Cloudflare และ Backup บน NAS',
        'Web & App (5 ระบบ): ดูแลเว็บ PHP/Laravel 3 เว็บ, WordPress 1 เว็บ และเว็บแอปพนักงาน 1 ระบบ',
        'Marketing Data: รวมข้อมูลโฆษณาและ Pixel จาก Meta, TikTok, Google และเว็บ เข้าศูนย์กลางที่ Supabase',
        'AI & ยอดขายจริง: เชื่อม Claude AI ให้ผู้บริหารวิเคราะห์โฆษณาและกระทบยอดขายจริง (MCS) เพื่อต่อยอด Content'
    ],
    highlights_en = array[
        'IT & Infra: Manage endpoints, meetings, Google/Microsoft permissions, Cloudflare, and NAS backups.',
        'Web & App (5 Systems): Maintain 3 PHP/Laravel sites, 1 WordPress site, and 1 internal staff app.',
        'Marketing Data: Centralize Meta, TikTok, Google Ads, website, and Pixel data into Supabase.',
        'AI & Attribution: Connect Claude AI to reconcile Meta Ads leads with MCS sales and guide content.'
    ],
    tech_used = array[
        'PHP / Laravel', 'WordPress', 'Supabase', 'Claude AI', 'Cloudflare',
        'NAS & Backup', 'Google / M365', 'Meta / TikTok / Google Ads'
    ],
    updated_at = now()
where start_date = date '2026-06-08'
  and employment_type = 'full_time';

-- 2. Update Freelance Role
update public.portfolio_experiences
set
    summary = 'พัฒนาเว็บแอป แดชบอร์ด AI Chat Agent และระบบอัตโนมัติให้ SME ลดงานซ้ำและดูข้อมูลเรียลไทม์',
    summary_en = 'Build web apps, dashboards, AI chat agents, and automations helping SMEs cut manual work.',
    highlights = array[
        'ระบบสั่งซื้อและสต็อกพร้อม AI แจ้งเตือนสรุปยอด — ลดเวลาตรวจสต็อก 50%',
        'ระบบเฝ้าระวังเซิร์ฟเวอร์ 24/7 แจ้งเตือนผ่าน LINE — รักษา Uptime 99.9% ลดเวลาแก้ปัญหา 70%',
        'พัฒนา AI Chat Agent และเชื่อม API/Webhook ด้วย Next.js, Supabase, n8n และ Google Sheets'
    ],
    highlights_en = array[
        'AI-assisted order & stock app with automated sales alerts — 50% faster inventory checks.',
        '24/7 proactive server monitor with LINE alerts — 99.9% uptime and 70% faster incident response.',
        'Built AI Chat Agents and API/Webhook automations with Next.js, Supabase, n8n, and Google Sheets.'
    ],
    updated_at = now()
where start_date = date '2024-01-01'
  and employment_type = 'freelance';

-- 3. Update SCB Role (Aligned with real CV: Financial Consultant, 2018-2023)
update public.portfolio_experiences
set
    role = 'Financial Consultant (ที่ปรึกษาทางการเงิน)',
    role_en = 'Financial Consultant & Business Operations',
    start_date = date '2018-01-01',
    end_date = date '2023-12-31',
    summary = 'ประสบการณ์ 5 ปีในสายงานที่ปรึกษาการเงินและธุรกิจธนาคาร เชี่ยวชาญการวิเคราะห์ลูกค้า มาตรฐานข้อมูล และกระบวนการองค์กร',
    summary_en = '5+ years in banking and financial advisory, building expertise in client analysis, compliance standards, and enterprise workflows.',
    highlights = array[
        'วิเคราะห์ความต้องการลูกค้า จัดทำข้อเสนอทางการเงิน และประเมินความเสี่ยงภายใต้ข้อกำหนดด้านกฎระเบียบ',
        'ต่อยอดมุมมองธุรกิจและข้อมูลลูกค้ามาวิเคราะห์จุดคอขวดเพื่อออกแบบระบบอัตโนมัติที่ใช้งานได้จริง'
    ],
    highlights_en = array[
        'Analyzed client needs, prepared tailored financial proposals, and evaluated risk under regulatory compliance.',
        'Applied enterprise banking and customer insight to spot bottlenecks and design practical automation systems.'
    ],
    tech_used = array['Financial Advisory', 'Business Analysis', 'Risk & Compliance'],
    updated_at = now()
where company ilike '%SCB%';

-- 4. Update Profile Summary (Bio) to match current role concisely
update public.portfolio_profile
set
    introduction = 'ประสบการณ์ 5 ปีจากสายธนาคาร (SCB) สู่สาย IT Operations, เว็บไซต์ และระบบข้อมูลการตลาด ปัจจุบันดูแลโครงสร้างพื้นฐานไอที เว็บไซต์ 5 ระบบ และวางศูนย์ข้อมูลโฆษณาบน Supabase เชื่อม Claude AI วิเคราะห์และกระทบยอดขายจริง (MCS)',
    introduction_en = '5 years in banking (SCB) turned IT Operations, Web & Marketing Data specialist. Managing IT infra, 5 production web systems, and a Supabase + Claude AI pipeline reconciling ad spend with real MCS sales.',
    updated_at = now()
where id is not null;
