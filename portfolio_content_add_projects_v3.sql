-- ============================================================
-- Portfolio content v3: three finished projects + HelpMe (current version)
-- Run in the Supabase SQL Editor of the portfolio project, AFTER
--   1) the code with public/media/projects/* is deployed, and
--   2) portfolio_content_concise_v2.sql has been run.
--
-- Safe to re-run: rows are matched by id and updated in place.
-- Arrays are passed as JSON and converted to each column's own type,
-- so the script works whether tags is text[] or jsonb.
--
-- Two of the new cards describe systems built for an employer. They name
-- no organization and carry no business figures; get the employer's OK
-- before publishing, or delete those two objects from the list below.
-- ============================================================

begin;

-- 1. New project cards (sort_order 6-8, after the existing five)
insert into public.portfolio_projects
    (id, title, title_en, category, linked_tech_items, subtitle, subtitle_en, description, description_en, icon, image_url, video_url, tags, link_url, sort_order)
select r.id, r.title, r.title_en, r.category, r.linked_tech_items, r.subtitle, r.subtitle_en, r.description, r.description_en, r.icon, r.image_url, r.video_url, r.tags, r.link_url, r.sort_order
from jsonb_populate_recordset(null::public.portfolio_projects, $json$
[
  {
    "id": "03a712e4-a02a-47ee-8a9c-c7463b291a72",
    "title": "AI Memory — คลังความจำร่วมของ AI",
    "title_en": "AI Memory — Shared Memory for AI Assistants",
    "category": "ai_agent",
    "linked_tech_items": [
      "PostgreSQL",
      "Python",
      "Docker"
    ],
    "subtitle": "MCP server ให้ Claude และ ChatGPT ใช้ความจำชุดเดียวกัน",
    "subtitle_en": "An MCP server that gives Claude and ChatGPT one shared memory",
    "description": "ปัญหา: AI แต่ละตัวและแต่ละแชตเริ่มจากศูนย์ ต้องเล่าบริบทซ้ำ และข้อผิดพลาดเดิมเกิดซ้ำ\n\nแก้ปัญหาด้วย: MCP server ที่เขียนเอง (Python + PostgreSQL บน Docker) ให้ AI ทุกตัวค้นและบันทึกความจำชุดเดียวกัน แยกตามธุรกิจ ประเภท และระดับความลับ และปฏิเสธรายการที่ผิดรูปแบบเอง\n\nวัดผลได้: AI 3 บัญชีใช้ความจำชุดเดียวกัน · ความลับ 4 ระดับ แยกสิทธิ์อ่าน-เขียนรายบัญชี · บันทึกบทเรียนตามแบบฟอร์ม กันพลาดซ้ำ",
    "description_en": "Problem: Each AI assistant and each new chat starts from zero, so context gets re-explained and old mistakes get repeated.\n\nSolution: A self-built MCP server (Python + PostgreSQL on Docker) lets every assistant search and save to the same memory, organized by business, type and sensitivity, and rejects entries that break the format.\n\nMeasurable Impact: 3 AI accounts share one memory · 4 sensitivity levels with per-account access · Lessons saved in a fixed format to prevent repeat mistakes",
    "icon": "🧠",
    "image_url": "/media/projects/ai-memory.jpg",
    "video_url": null,
    "tags": [
      "MCP",
      "Python",
      "PostgreSQL",
      "Docker",
      "Claude",
      "ChatGPT"
    ],
    "link_url": null,
    "sort_order": 6
  },
  {
    "id": "f0a3b4b1-8457-4a9e-8c51-cf15dd516df8",
    "title": "เว็บแอปพนักงานคลินิก — ตารางเวร ลงเวลา และการลา",
    "title_en": "Clinic Staff Web App — Shifts, Attendance & Leave",
    "category": "web_app",
    "linked_tech_items": [
      "Next.js",
      "Supabase",
      "PostgreSQL",
      "Docker"
    ],
    "subtitle": "ระบบ HR ภายใน แยกหน้าจอและสิทธิ์ตามบทบาท",
    "subtitle_en": "Internal HR system with role-based screens and permissions",
    "description": "ปัญหา: คลินิกต้องจัดเวร ตรวจเวลาเข้าออก คิด OT และอนุมัติลา โดยข้อมูลส่วนตัวของพนักงานต้องเห็นได้เฉพาะคนที่มีสิทธิ์\n\nแก้ปัญหาด้วย: เว็บแอป Next.js + Supabase รวมตารางเวร เวลาสแกนนิ้ว OT และใบลาไว้ที่เดียว คุมสิทธิ์ตามบทบาทถึงระดับแถวในฐานข้อมูล และมีชุดทดสอบอัตโนมัติก่อนขึ้นระบบจริง\n\nวัดผลได้: ทดสอบอัตโนมัติกว่า 250 ข้อก่อนขึ้นจริง · รวมเวร เวลาเข้าออก OT และใบลาไว้ในระบบเดียว · สิทธิ์แยกตามบทบาท คุมถึงระดับแถวในฐานข้อมูล",
    "description_en": "Problem: The clinic has to plan shifts, check attendance, calculate overtime and approve leave, while staff personal data stays visible only to people with permission.\n\nSolution: A Next.js + Supabase web app brings shifts, fingerprint attendance, overtime and leave into one place, enforces role-based access down to database rows, and ships with an automated test suite.\n\nMeasurable Impact: 250+ automated tests before each release · Shifts, attendance, overtime and leave in one system · Role-based access enforced at database row level",
    "icon": "🗓️",
    "image_url": "/media/projects/staff-web-app.jpg",
    "video_url": null,
    "tags": [
      "Next.js",
      "Supabase",
      "PostgreSQL",
      "RLS",
      "Docker",
      "HR"
    ],
    "link_url": null,
    "sort_order": 7
  },
  {
    "id": "83af72b3-7723-448f-bc54-d098f5df182f",
    "title": "ชุด AI Skills ทำรายงานการตลาด",
    "title_en": "AI Skills for Marketing Reports",
    "category": "automation",
    "linked_tech_items": [
      "Supabase",
      "PostgreSQL",
      "Python"
    ],
    "subtitle": "สั่งด้วยประโยคเดียว ได้รายงาน PDF จากข้อมูลจริง",
    "subtitle_en": "One request in, a PDF report from real data out",
    "description": "ปัญหา: รายงานโฆษณาและยอดจองต้องรวมตัวเลขจากหลายแหล่งและพิมพ์ลงรายงานเองทุกรอบ รูปแบบแต่ละฉบับไม่เหมือนกัน\n\nแก้ปัญหาด้วย: เขียน Claude Skills 14 ตัว ดึงข้อมูลจาก Supabase แล้วสร้างรายงาน PDF จากแม่แบบกลาง ตั้งแต่รายวัน ยอดจอง สรุปเดือน จนถึงพยากรณ์เป้าและบทวิเคราะห์ผู้บริหาร\n\nวัดผลได้: รายงาน 12 แบบ สั่งได้ด้วยประโยคเดียว · ตัวเลขดึงจากฐานข้อมูลเดียว ไม่พิมพ์มือ · ทุกฉบับใช้รูปแบบเดียวกันจากแม่แบบกลาง",
    "description_en": "Problem: Ad and booking reports meant pulling numbers from several sources and typing them into each report by hand, and no two reports looked the same.\n\nSolution: 14 Claude Skills pull data from Supabase and build PDF reports from one shared template: daily, bookings and monthly reports, plus target forecasts and executive reviews.\n\nMeasurable Impact: 12 report types, each from a single request · Numbers come from one database, not typed by hand · Every report follows the same shared template",
    "icon": "📑",
    "image_url": "/media/projects/ai-report-skills.jpg",
    "video_url": null,
    "tags": [
      "Claude Skills",
      "Supabase",
      "PostgreSQL",
      "Python",
      "PDF",
      "Meta Ads"
    ],
    "link_url": null,
    "sort_order": 8
  }
]
$json$::jsonb) as r
on conflict (id) do update set
    title = excluded.title, title_en = excluded.title_en, category = excluded.category, linked_tech_items = excluded.linked_tech_items, subtitle = excluded.subtitle, subtitle_en = excluded.subtitle_en, description = excluded.description, description_en = excluded.description_en, icon = excluded.icon, image_url = excluded.image_url, video_url = excluded.video_url, tags = excluded.tags, link_url = excluded.link_url, sort_order = excluded.sort_order,
    updated_at = now();

-- 2. HelpMe CheckSystem: describe the current self-built toolkit (the n8n flow was retired).
--    The video still shows the earlier LINE menu; re-record it when convenient.
update public.portfolio_projects p
set
    subtitle = 'ชุดดูแลเซิร์ฟเวอร์ 24/7 สั่งงานและรับแจ้งเตือนผ่าน LINE',
    subtitle_en = '24/7 server care kit, run and alerted through LINE',
    description = r.description,
    description_en = r.description_en,
    tags = r.tags,
    updated_at = now()
from jsonb_populate_record(null::public.portfolio_projects, $json$
{
  "description": "ปัญหา: เซิร์ฟเวอร์ล่มโดยไม่มีสัญญาณเตือน เกิด Downtime และเพิ่มงานให้ทีม IT\n\nแก้ปัญหาด้วย: ชุดเครื่องมือที่เขียนเองบน Linux ตรวจบริการทุก 3 นาที กู้บริการหลักเองแบบจำกัดครั้ง สำรองข้อมูลทุกคืน ทดสอบกู้คืนทุกเดือน และมีบอท LINE ให้ดูสถานะหรือสั่งงานโดยต้องกดยืนยันก่อน\n\nวัดผลได้: Uptime 99.9% · ลดเวลาตอบสนองเหตุฉุกเฉิน 70% · ตรวจพบความผิดปกติเร็วขึ้น 5 เท่า",
  "description_en": "Problem: Servers failed without warning, causing downtime and extra work for IT.\n\nSolution: A self-built Linux toolkit checks services every 3 minutes, restarts core services on its own within strict limits, backs up nightly, runs a restore test every month, and includes a LINE bot for status and commands that need a confirmation tap.\n\nMeasurable Impact: 99.9% uptime · 70% shorter emergency response time · 5x faster anomaly detection",
  "tags": [
    "Linux",
    "Python",
    "systemd",
    "Docker",
    "LINE Messaging API",
    "Healthchecks"
  ]
}
$json$::jsonb) as r
where p.id = '97047447-f21f-43d6-a8a6-e5ecd8fe46a9';

commit;

-- 3. Check the result (expect 8 rows: 3 web_app, 3 ai_agent, 2 automation)
select sort_order, title, category, image_url, tags
from public.portfolio_projects
order by sort_order;

-- ------------------------------------------------------------
-- ROLLBACK of this script:
--
-- delete from public.portfolio_projects
-- where id in ('03a712e4-a02a-47ee-8a9c-c7463b291a72', 'f0a3b4b1-8457-4a9e-8c51-cf15dd516df8', '83af72b3-7723-448f-bc54-d098f5df182f');
--
-- HelpMe text and tags: restore from public.portfolio_projects_backup_v2
-- (see the rollback note at the end of portfolio_content_concise_v2.sql).
-- ------------------------------------------------------------
