-- ============================================================
-- Portfolio content v2: concise TH/EN copy + project media + categories
-- Run once in the Supabase SQL Editor of the portfolio project.
--
-- ORDER MATTERS: deploy the code that contains public/media/projects/*
-- first, then run this script. The media paths below point at files
-- served by the site itself (/media/projects/...).
--
-- Safe to re-run. A backup of both tables is taken on the first run.
-- ============================================================

begin;

-- 0. Backup (first run only). RLS is enabled with no policy, so the
--    backup tables are not readable through the public API.
create table if not exists public.portfolio_projects_backup_v2 as
    select * from public.portfolio_projects;
alter table public.portfolio_projects_backup_v2 enable row level security;

create table if not exists public.portfolio_profile_backup_v2 as
    select * from public.portfolio_profile;
alter table public.portfolio_profile_backup_v2 enable row level security;

-- 1. Profile: one clear role line + a concrete tagline (also trims stray spaces)
update public.portfolio_profile
set
    headline = 'นักพัฒนาระบบข้อมูลและ Marketing Automation',
    headline_en = 'Marketing & Data Automation Specialist',
    tagline = 'สร้างเว็บแอป แชตบอต AI และระบบอัตโนมัติ ให้ทีมลดงานซ้ำและตัดสินใจจากข้อมูลจริง',
    tagline_en = 'Web apps, AI chatbots and automation that cut manual work and surface real data.',
    updated_at = now()
where id = '9bddc2aa-4dfb-4300-82e4-48c703ab180a';

-- 2. SmartShip (was: "ร้านขายกล่อง,บรรจุภัณฑ์" / "SmartShip")
--    EN numbers now match the Thai version. Video URL is left as-is; only a cover image is added.
update public.portfolio_projects
set
    title = 'SmartShip — ระบบสั่งซื้อและสต็อกร้านบรรจุภัณฑ์',
    title_en = 'SmartShip — Order & Inventory System',
    subtitle = 'เว็บสั่งซื้อ + หลังบ้านจัดการสต็อก พร้อม AI สรุปยอด',
    subtitle_en = 'AI-assisted order & inventory management',
    category = 'web_app',
    description = E'ปัญหา: สต็อกไม่แม่นยำและตัดสินใจช้า ทำให้เสียรายได้\n\nแก้ปัญหาด้วย: เว็บแอปจัดการออเดอร์และสต็อกเรียลไทม์ มี AI สรุปยอดและแจ้งเตือนอัตโนมัติ\n\nวัดผลได้: เช็กสต็อกเรียลไทม์ ประหยัดเวลา 50% · จัดการยอดขายแม่นยำ 90% · ลดเวลาค้นหาสินค้า 50%',
    description_en = E'Problem: Inaccurate stock and slow decisions were costing revenue.\n\nSolution: A web app for orders and real-time stock, with AI sales summaries and automatic alerts.\n\nMeasurable Impact: 50% less time checking stock, in real time · 90% accuracy in sales records · 50% less time finding products',
    image_url = '/media/projects/smartship.jpg',
    updated_at = now()
where id = '1901ddf2-df71-476c-858a-33f42c002b33';

-- 3. HelpMe CheckSystem (text now describes the current self-built toolkit, not the old n8n flow)
--    Old video (18.2 MB): https://ddmabddmmcmpsmkzytju.supabase.co/storage/v1/object/public/portfolio/project-video_url-1771493115782.mp4
update public.portfolio_projects
set
    subtitle = 'ชุดดูแลเซิร์ฟเวอร์ 24/7 สั่งงานและรับแจ้งเตือนผ่าน LINE',
    subtitle_en = '24/7 server care kit, run and alerted through LINE',
    tags = (jsonb_populate_record(null::public.portfolio_projects, '{"tags": ["Linux", "Python", "systemd", "Docker", "LINE Messaging API", "Healthchecks"]}'::jsonb)).tags,
    category = 'automation',
    description = E'ปัญหา: เซิร์ฟเวอร์ล่มโดยไม่มีสัญญาณเตือน เกิด Downtime และเพิ่มงานให้ทีม IT\n\nแก้ปัญหาด้วย: ชุดเครื่องมือที่เขียนเองบน Linux ตรวจบริการทุก 3 นาที กู้บริการหลักเองแบบจำกัดครั้ง สำรองข้อมูลทุกคืน ทดสอบกู้คืนทุกเดือน และมีบอท LINE ให้ดูสถานะหรือสั่งงานโดยต้องกดยืนยันก่อน\n\nวัดผลได้: Uptime 99.9% · ลดเวลาตอบสนองเหตุฉุกเฉิน 70% · ตรวจพบความผิดปกติเร็วขึ้น 5 เท่า',
    description_en = E'Problem: Servers failed without warning, causing downtime and extra work for IT.\n\nSolution: A self-built Linux toolkit checks services every 3 minutes, restarts core services on its own within strict limits, backs up nightly, runs a restore test every month, and includes a LINE bot for status and commands that need a confirmation tap.\n\nMeasurable Impact: 99.9% uptime · 70% shorter emergency response time · 5x faster anomaly detection',
    image_url = '/media/projects/helpme-checksystem.jpg',
    video_url = '/media/projects/helpme-checksystem.mp4',
    updated_at = now()
where id = '97047447-f21f-43d6-a8a6-e5ecd8fe46a9';

-- 4. Kids' meal chatbot (was: "Chat bot" / "Chatbot")
--    Old video (6.3 MB): https://ddmabddmmcmpsmkzytju.supabase.co/storage/v1/object/public/portfolio/project-video_url-1769330273536.mp4
update public.portfolio_projects
set
    title = 'แชตบอตแนะนำเมนูเด็ก 1–6 ขวบ',
    title_en = 'Kids'' Meal Chatbot (Ages 1–6)',
    subtitle = 'ผู้ช่วยวางแผนมื้ออาหารสำหรับผู้ปกครอง ผ่าน LINE',
    subtitle_en = 'Meal-planning assistant for parents, on LINE',
    category = 'ai_agent',
    description = E'ปัญหา: ผู้ปกครองคิดเมนูไม่ออก เสียเวลาค้นหา และสารอาหารไม่เพียงพอสำหรับเด็ก\n\nแก้ปัญหาด้วย: แชตบอตแนะนำเมนูตามวัย 1–6 ขวบ พร้อมขั้นตอนทำอาหารและคำแนะนำโภชนาการ\n\nวัดผลได้: ลดเวลาค้นหาเมนู 80–90% · เลือกเมนูได้มั่นใจขึ้น · ลดความสับสนจากข้อมูลหลายแหล่ง',
    description_en = E'Problem: Parents run out of meal ideas, lose time searching, and kids'' meals fall short on nutrition.\n\nSolution: A chatbot that suggests meals for ages 1–6, with recipes and age-appropriate nutrition tips.\n\nMeasurable Impact: 80–90% less time searching for meals · More confident meal choices · Less confusion from scattered sources',
    image_url = '/media/projects/kids-meal-chatbot.jpg',
    video_url = '/media/projects/kids-meal-chatbot.mp4',
    updated_at = now()
where id = 'e2037786-510f-438e-88ba-4d20bb66e7cc';

-- 5. K2P Tire: first image + video for this project (captured from the live site)
update public.portfolio_projects
set
    title = 'K2P Tire — เว็บค้นหายางรถยนต์',
    title_en = 'K2P Tire — Tire Finder Website',
    subtitle = 'ค้นหายางตามสเปกรถ พร้อม Tracking การตลาด',
    subtitle_en = 'Tire search by vehicle spec with marketing tracking',
    category = 'web_app',
    description = E'ปัญหา: ลูกค้าหายางที่ตรงกับรถตัวเองยาก ร้านเช็กสต็อกด้วยมือ ทำให้ปิดการขายช้า\n\nแก้ปัญหาด้วย: เว็บ Next.js + Supabase ค้นหายางตามสเปกรถ เชื่อม GTM และ Google Ads เพื่อวัดพฤติกรรมลูกค้า\n\nวัดผลได้: ลดงานแอดมินเช็กสต็อกและตอบคำถามกว่า 50% · ลูกค้าค้นหายางตรงสเปกได้เอง 100% · วัด ROI และ Conversion ของโฆษณาได้แม่นยำ',
    description_en = E'Problem: Customers struggled to find tires that fit their car, and manual stock checks slowed sales.\n\nSolution: A Next.js + Supabase site with search by vehicle spec, connected to GTM and Google Ads to track customer behavior.\n\nMeasurable Impact: 50%+ less admin time on stock checks and basic questions · Customers find exact-fit tires on their own, 100% · Accurate ad ROI and conversion tracking',
    image_url = '/media/projects/k2p-tire.jpg',
    video_url = '/media/projects/k2p-tire.mp4',
    updated_at = now()
where id = 'fa119595-27f3-42f5-9ef7-3453f8da47ce';

-- 6. Kati (clinic booking chatbot): copy only, no media yet
update public.portfolio_projects
set
    title = 'Kati — แชตบอต AI จองคิวคลินิก',
    title_en = 'Kati — AI Booking Assistant for Clinics',
    subtitle = 'รับจองคิวบน LINE/Facebook และตามลูกค้าที่ข้อมูลไม่ครบ',
    subtitle_en = 'Books appointments on LINE/Facebook and recovers drop-offs',
    category = 'ai_agent',
    description = E'ปัญหา: ลูกค้าทักจองคิวแต่ให้ข้อมูลไม่ครบแล้วหายไป แอดมินต้องไล่อ่านแชตย้อนหลัง เสียเวลาและตกหล่น\n\nแก้ปัญหาด้วย: แชตบอต OpenAI + n8n เก็บชื่อ เบอร์ อาการ และเวลา ลง CRM อัตโนมัติ พร้อมระบบ Recheck หาเคสข้อมูลไม่ครบและแจ้งแอดมินผ่าน LINE\n\nวัดผลได้: ลดเวลาแอดมินตรวจแชตและสรุปคิวกว่า 80% · ตามลูกค้าที่หลุดจองกลับมาได้เร็ว · ข้อมูลการจอง 100% รวมอยู่ใน Google Sheets',
    description_en = E'Problem: Patients started a booking in chat, left details incomplete and dropped off; admins re-read long chat logs to follow up.\n\nSolution: An OpenAI + n8n chatbot captures name, phone, symptom and time into the CRM, and a Recheck workflow finds incomplete bookings and alerts admins on LINE.\n\nMeasurable Impact: 80%+ less admin time reviewing chats and bookings · Faster recovery of dropped bookings · 100% of booking data centralized in Google Sheets',
    updated_at = now()
where id = '9f084625-c683-42f1-bcf6-a16b64b88b40';

commit;

-- 7. Check the result (expect 5 rows: 2 web_app, 1 automation, 2 ai_agent)
select sort_order, title, category, image_url, video_url
from public.portfolio_projects
order by sort_order;

-- ------------------------------------------------------------
-- OPTIONAL: box.mybabymeal.com currently answers "DEPLOYMENT_PAUSED".
-- Either resume that deployment in Vercel, or remove the dead link:
--
-- update public.portfolio_projects
-- set link_url = null
-- where id = '1901ddf2-df71-476c-858a-33f42c002b33';
--
-- ROLLBACK (restores every column touched above):
--
-- update public.portfolio_projects p
-- set title = b.title, title_en = b.title_en, subtitle = b.subtitle,
--     subtitle_en = b.subtitle_en, description = b.description,
--     description_en = b.description_en, category = b.category,
--     image_url = b.image_url, video_url = b.video_url, tags = b.tags
-- from public.portfolio_projects_backup_v2 b
-- where p.id = b.id;
--
-- update public.portfolio_profile p
-- set headline = b.headline, headline_en = b.headline_en,
--     tagline = b.tagline, tagline_en = b.tagline_en
-- from public.portfolio_profile_backup_v2 b
-- where p.id = b.id;
-- ------------------------------------------------------------
