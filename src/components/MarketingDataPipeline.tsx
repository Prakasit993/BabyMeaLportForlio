'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLanguage, type Locale } from '@/lib/context/language-context'
import SpotlightCard from '@/components/fx/SpotlightCard'
import {
    ArrowRightIcon,
    BriefcaseIcon,
    CheckIcon,
    ClockIcon,
    CpuIcon,
    DatabaseIcon,
    ShieldCheckIcon,
    SparklesIcon,
    TrendUpIcon,
    WorkflowIcon,
} from '@/components/Icons'

type StageId = 'sources' | 'supabase' | 'claude' | 'mcs'
type ViewMode = 'executive' | 'it'

interface StagePerspectiveCopy {
    badge: Record<Locale, string>
    headline: Record<Locale, string>
    summary: Record<Locale, string>
    bullets: Record<Locale, string>[]
}

interface PipelineStage {
    id: StageId
    step: string
    title: Record<Locale, string>
    subtitle: Record<Locale, string>
    chips: string[]
    accentHex: string
    activeRingClass: string
    iconBgClass: string
    stepTextClass: string
    chipClass: string
    executive: StagePerspectiveCopy
    it: StagePerspectiveCopy
}

const PIPELINE_STAGES: PipelineStage[] = [
    {
        id: 'sources',
        step: '01',
        title: {
            th: 'n8n Ingestion',
            en: 'n8n Ingestion',
        },
        subtitle: {
            th: 'เชื่อมกลางแทนคีย์ Excel รายวัน',
            en: 'Middleware replacing daily Excel',
        },
        chips: ['n8n', 'FB / IG / TikTok', 'Web / SEO / Maps'],
        accentHex: '#22d3ee',
        activeRingClass:
            'border-cyan-400/55 bg-[#0c1a30] shadow-[0_0_28px_rgba(34,211,238,0.16)]',
        iconBgClass: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',
        stepTextClass: 'text-cyan-300',
        chipClass: 'bg-cyan-500/10 border-cyan-400/25 text-cyan-200',
        executive: {
            badge: { th: 'ภาพรวมธุรกิจ · เลิกกรอก Excel ด้วยมือ', en: 'Executive View · Zero Manual Excel' },
            headline: {
                th: 'นำ n8n มาเชื่อมกลางดึงข้อมูลทุกแพลตฟอร์มอัตโนมัติแทนการลง Excel รายวัน',
                en: 'Use n8n middleware to collect multi-platform metrics automatically every morning.',
            },
            summary: {
                th: 'จากเดิมที่ต้องไล่เปิดรายงานแยกแพลตฟอร์มทุกเช้าแล้วกรอกลง Excel ระบบ n8n ดึงข้อมูล Facebook, Instagram, TikTok, Website/SEO, Google Maps และคิวนัดหมายมารวมให้ทุกวันโดยอัตโนมัติ',
                en: 'Instead of opening multiple dashboards and pasting daily numbers into Excel, automated n8n workflows sync Facebook, Instagram, TikTok, Website/SEO, Google Maps, and daily bookings on schedule.',
            },
            bullets: [
                {
                    th: 'รวบข้อมูล 5 แพลตฟอร์มหลัก + ตารางนัดหมายรายวันครบโดยไม่ต้องคีย์มือ',
                    en: 'Collects 5 online channels plus daily appointment schedules with zero manual entry.',
                },
                {
                    th: 'ข้อมูลพร้อมใช้งานตั้งแต่ 06:21–09:09 น. ก่อนทีมเริ่มประชุมวางแผนงาน',
                    en: 'Data refreshes automatically between 06:21 and 09:09 AM before morning standups.',
                },
                {
                    th: 'ลดเวลาทำรายงานซ้ำซ้อนและป้องกันตัวเลขตกหล่นจากการก๊อปปี้ข้ามไฟล์',
                    en: 'Eliminates repetitive report prep and human copy-paste errors across sheets.',
                },
            ],
        },
        it: {
            badge: { th: 'เชิงเทคนิค · n8n Middleware', en: 'IT / Data · n8n Middleware' },
            headline: {
                th: 'n8n Scheduled Workflows & Webhooks ดึงข้อมูลรายวันและทุก 4 ชั่วโมง',
                en: 'Orchestrate scheduled n8n syncs (daily + 4h snapshots) with sync-alert checks.',
            },
            summary: {
                th: 'ออกแบบท่อ n8n แยกจังหวะซิงก์ตามความถี่จริง: โซเชียลตอน 06:21, Short-form & SEO ตอน 07:30, รายงานนัดหมาย 09:09 และ Ad Creative/Video Stats ทุก 4 ชั่วโมง พร้อมเช็ก Sync Alert อัตโนมัติ',
                en: 'Separate n8n pipelines run at domain-matched cadences: 06:21 Social APIs, 07:30 Short-form & Search Console, 09:09 Appointment sync, and 4h Creative/Video snapshots with automated health alerts.',
            },
            bullets: [
                {
                    th: 'แยก Batch ดึง `ad_insights`, `ad_creative_4h`, `ad_video_stats` และ `seo_query_performance`',
                    en: 'Modular workflows ingest ad insights, 4h creative snapshots, video retention, and SEO data.',
                },
                {
                    th: 'มีกติกา `v_sync_alerts` และ `ads_watch_rules` ตรวจจับข้อมูลขาดหรือค่าผิดปกติ',
                    en: 'Automated `v_sync_alerts` and `ads_watch_rules` catch stale pulls or sudden anomalies.',
                },
                {
                    th: 'Upsert เข้า Supabase แบบ Idempotent ไม่เกิดแถวซ้ำแม้รันซ้ำหรือรีทราย',
                    en: 'Idempotent upserts prevent duplicate records during retries or backfills.',
                },
            ],
        },
    },
    {
        id: 'supabase',
        step: '02',
        title: {
            th: 'Supabase Data Center',
            en: 'Supabase Data Center',
        },
        subtitle: {
            th: 'ศูนย์กลางจัดเก็บข้อมูลแยกแต่ละแพลตฟอร์ม',
            en: 'Platform-separated PostgreSQL hub',
        },
        chips: ['Supabase', '24K+ Ad Rows', 'Watch Rules'],
        accentHex: '#818cf8',
        activeRingClass:
            'border-indigo-400/55 bg-[#121636] shadow-[0_0_28px_rgba(99,102,241,0.18)]',
        iconBgClass: 'bg-indigo-500/15 border-indigo-400/35 text-indigo-300',
        stepTextClass: 'text-indigo-300',
        chipClass: 'bg-indigo-500/10 border-indigo-400/25 text-indigo-200',
        executive: {
            badge: { th: 'ภาพรวมธุรกิจ · Data Center กลาง', en: 'Executive View · Central Data Center' },
            headline: {
                th: 'ใช้ Supabase เป็น Data Center กลางเก็บข้อมูลแยกแต่ละแพลตฟอร์มอย่างเป็นระบบ',
                en: 'Govern all platform metrics in one Supabase Data Center separated cleanly by channel.',
            },
            summary: {
                th: 'ข้อมูลนับหมื่นรายการจากทุกแคมเปญ โพสต์ วิดีโอ ค้นหา Google และนัดหมายลูกค้า ถูกจัดเก็บในที่เดียว ดูเทียบค่าเฉลี่ย 7 วันย้อนหลังและวิเคราะห์เจาะรายโฆษณาได้ตลอดเวลา',
                en: 'Tens of thousands of ad, creative, video, SEO, and appointment records are organized inside one central hub so teams can track 7-day baselines and ad-level history anytime.',
            },
            bullets: [
                {
                    th: 'จัดหมวดข้อมูลแยกตามแพลตฟอร์มชัดเจน ค้นหาย้อนหลังและเปรียบเทียบข้ามช่องทางได้ง่าย',
                    en: 'Clean per-platform separation makes cross-channel comparisons fast and reliable.',
                },
                {
                    th: 'รองรับข้อมูลแคมเปญระดับละเอียดมากกว่า 24,000+ รายการพร้อมประวัติเปลี่ยนแคมเปญ',
                    en: 'Stores 24,000+ granular ad insight records plus full campaign change history.',
                },
                {
                    th: 'ปลอดภัยด้วยสิทธิ์ระดับองค์กร ผู้บริหารและระบบ AI อ่านข้อมูลชุดเดียวกัน',
                    en: 'Governed permissions ensure leadership and AI tools share one verified source of truth.',
                },
            ],
        },
        it: {
            badge: { th: 'เชิงเทคนิค · PostgreSQL Schema + RLS', en: 'IT / Data · PostgreSQL + RLS' },
            headline: {
                th: 'โครงสร้างตารางระดับ Production แยกมิติโฆษณา, SEO, นัดหมาย และ Audit',
                en: 'Multi-table PostgreSQL architecture separating ads, creatives, SEO, bookings & alerts.',
            },
            summary: {
                th: 'ออกแบบ Data Center บน Supabase PostgreSQL แยกตารางชัดเจน เช่น `ad_insights` (24,800+ rows), `ad_creative_4h`, `ad_video_stats`, `seo_query_performance`, `appointment_events` และ `v_sync_alerts`',
                en: 'Production PostgreSQL warehouse organizes dedicated tables (`ad_insights` 24,800+ rows, `ad_creative_4h`, `ad_video_stats`, `seo_query_performance`, `appointment_events`, and `v_sync_alerts`).',
            },
            bullets: [
                {
                    th: 'แยกตารางระดับ Account, Campaign, Adset, Creative และ 4h Snapshots ชัดเจน',
                    en: 'Granular schema covers account registry, 4h creative snapshots, age/region & video stats.',
                },
                {
                    th: 'สร้าง View เปรียบเทียบค่าเฉลี่ย 7 วัน (`vs 7d avg`) และ Backup Definitions อัตโนมัติ',
                    en: 'Analytical views compute rolling 7-day baselines and monitor rule thresholds.',
                },
                {
                    th: 'เปิดใช้งาน Row-Level Security (RLS) และ Read-only Views สำหรับชั้น MCP',
                    en: 'Protected by Row-Level Security (RLS) and scoped read-only SQL views for MCP access.',
                },
            ],
        },
    },
    {
        id: 'claude',
        step: '03',
        title: {
            th: 'LINE Brief & MCP',
            en: 'LINE Brief & MCP',
        },
        subtitle: {
            th: 'การ์ดสรุปทุกเช้า + MCP ให้ผู้บริหารวิเคราะห์',
            en: 'Morning LINE cards + Executive MCP',
        },
        chips: ['LINE Flex Cards', 'MCP Server', 'Claude AI'],
        accentHex: '#c084fc',
        activeRingClass:
            'border-violet-400/55 bg-[#171235] shadow-[0_0_28px_rgba(168,85,247,0.18)]',
        iconBgClass: 'bg-violet-500/15 border-violet-400/35 text-violet-300',
        stepTextClass: 'text-violet-300',
        chipClass: 'bg-violet-500/10 border-violet-400/25 text-violet-200',
        executive: {
            badge: { th: 'ภาพรวมธุรกิจ · รายงานเช้า + AI MCP', en: 'Executive View · Daily Brief & MCP' },
            headline: {
                th: 'ส่งการ์ดสรุปเข้า LINE ทุกเช้า พร้อม MCP ให้ผู้บริหารถาม-วิเคราะห์เจาะลึกได้เอง',
                en: 'Push morning summary cards to LINE and empower executives to analyze data via MCP.',
            },
            summary: {
                th: 'ทุกเช้าผู้บริหารเห็นภาพรวม 5 แพลตฟอร์ม (FB, IG, TikTok, เว็บไซต์, Maps) และรายงานนัดหมายประจำวันในแชตทันที และหากอยากเจาะลึกเพิ่มเติมก็ถาม AI ผ่าน MCP ได้โดยตรงว่าอะไรเป็นอย่างไร',
                en: 'Every morning leadership receives 5-channel summary cards and appointment schedules directly in chat—and can query the Supabase Data Center live through MCP whenever deeper answers are needed.',
            },
            bullets: [
                {
                    th: 'การ์ด LINE Flex อ่านง่าย เทียบเปอร์เซ็นต์ขึ้น-ลงกับค่าเฉลี่ย 7 วัน (% vs 7d avg)',
                    en: 'Scannable LINE Flex carousel highlights growth vs. 7-day averages automatically.',
                },
                {
                    th: 'เชื่อม MCP กับ Claude AI ให้ผู้บริหารพิมพ์ถามข้อมูลข้ามแพลตฟอร์มได้ทันที',
                    en: 'MCP connection lets executives query cross-channel performance in natural language.',
                },
                {
                    th: 'เปลี่ยนจากการอ่านตัวเลขดิบ เป็นการสรุปสาเหตุและคำแนะนำที่นำไปสั่งงานต่อได้',
                    en: 'Turns raw daily numbers into clear diagnostics and next-step action plans.',
                },
            ],
        },
        it: {
            badge: { th: 'เชิงเทคนิค · LINE Flex + MCP Server', en: 'IT / Data · LINE Flex + MCP' },
            headline: {
                th: 'สร้าง LINE Flex Carousel จาก Data Center คู่กับ MCP Server แบบ Read-only',
                en: 'Automated LINE Flex JSON dispatch paired with a scoped Read-only MCP interface.',
            },
            summary: {
                th: 'n8n เรียกข้อมูลสรุปจาก Supabase Views มาประกอบเป็นการ์ด LINE Flex แยก 5 แพลตฟอร์มและรายงานนัดหมาย พร้อมเปิดช่องทาง MCP (Model Context Protocol) ให้ Claude AI รัน Read-only SQL ได้ปลอดภัย',
                en: 'n8n compiles multi-bubble LINE Flex messages from PostgreSQL views while the MCP layer gives Claude AI schema-aware, read-only SQL access to investigate any campaign cohort.',
            },
            bullets: [
                {
                    th: 'Push Reporting: 08:30 สรุปทราฟฟิก/คอนเทนต์ 5 ช่องทาง + 09:09 สรุปนัดหมายประจำวัน',
                    en: 'Scheduled push delivery: 08:30 channel digest + 09:09 daily booking briefing.',
                },
                {
                    th: 'Pull Analytics (MCP): AI คิวรีตรง `ad_insights`, `ad_creative_4h` และตารางนัดหมาย',
                    en: 'Pull analytics via MCP: AI joins ad insights, 4h creatives, and booking outcomes live.',
                },
                {
                    th: 'จำกัดสิทธิ์ MCP เป็น Read-only และซ่อนคอลัมน์ละเอียดอ่อนตามนโยบายความปลอดภัย',
                    en: 'Strict read-only MCP boundaries protect production integrity and privacy.',
                },
            ],
        },
    },
    {
        id: 'mcs',
        step: '04',
        title: {
            th: '10-Ad Attribution',
            en: '10-Ad Attribution',
        },
        subtitle: {
            th: 'แยกโฆษณา “แชทเยอะ” vs “ปิดยอดจริง”',
            en: 'Inbox volume vs. true revenue',
        },
        chips: ['10-Ad Matrix', 'Chat vs Sales', 'Content Plan'],
        accentHex: '#34d399',
        activeRingClass:
            'border-emerald-400/55 bg-[#0b1f24] shadow-[0_0_28px_rgba(16,185,129,0.16)]',
        iconBgClass: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
        stepTextClass: 'text-emerald-300',
        chipClass: 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200',
        executive: {
            badge: { th: 'ภาพรวมธุรกิจ · ตัดสินใจวางแผนต่อ', en: 'Executive View · Budget & Content' },
            headline: {
                th: 'ยิงโฆษณา 10 ตัว: รู้ชัดว่าตัวไหน “แชทดีแต่ปิดน้อย” และตัวไหน “แชทน้อยแต่กวาดยอดจริง”',
                en: 'Across 10 active ads: separate high-chat decoys from quiet revenue winners.',
            },
            summary: {
                th: 'บ่อยครั้ง 2 ใน 10 โฆษณานำคนทักแชทเข้ามาดีมากแต่ปิดการขายได้น้อย ในขณะที่ตัวที่แชทน้อยกว่ากลับปิดยอดขายจริงกลับมาสูงกว่า — ระบบนี้นำเสนอภาพรวมให้ผู้บริหารปรับงบและต่อยอด Content ได้ทันที',
                en: 'Often 2 out of 10 ads flood the inbox with low-converting chats while quieter ads quietly bring the highest closed revenue—giving leadership clear facts to reallocate budget and guide the next content shoot.',
            },
            bullets: [
                {
                    th: 'ไม่หลงตัวเลขทักแชทราคาถูก เห็นคุณภาพลูกค้าและยอดปิดจริงเทียบรายชิ้นโฆษณา',
                    en: 'Stops optimizing for cheap inbox volume alone by ranking ads on real closed revenue.',
                },
                {
                    th: 'แยกได้ชัดเจนว่าชิ้นงานโฆษณา 2 ตัวไหนควรขยายงบ และตัวไหนควรปรับข้อความ/กลุ่มเป้าหมาย',
                    en: 'Flags which ads deserve budget scaling and which need creative or targeting fixes.',
                },
                {
                    th: 'เปลี่ยน Insight เป็นโจทย์ทำคอนเทนต์รอบถัดไป (Content Loop) ที่ดึงลูกค้าตัวจริง',
                    en: 'Turns proven revenue signals into higher-converting briefs for the content team.',
                },
            ],
        },
        it: {
            badge: { th: 'เชิงเทคนิค · Cross-Table Attribution', en: 'IT / Data · Cross-Table Join' },
            headline: {
                th: 'Join ข้อมูล Ad Creative ระดับตัวโฆษณาเข้ากับ Event นัดหมายและยอดปิดขายจริง',
                en: 'Join ad-level creative stats against appointment events, MCS sales & watch rules.',
            },
            summary: {
                th: 'เชื่อม `ad_insights` + `ad_creative_4h` + `ad_video_stats` เข้ากับ `appointment_events` และยอด MCS เพื่อคำนวณ Funnel เต็มสายตั้งแต่ Impression → Inbox → Booking → Closed Revenue พร้อมตั้ง `ads_watch_rules` คุมงบ',
                en: 'Reconciles `ad_insights`, `ad_creative_4h`, and `ad_video_stats` with `appointment_events` & closed sales to compute true ad-level funnel ROI while enforcing automated `ads_watch_rules`.',
            },
            bullets: [
                {
                    th: 'วัดผล Funnel ต่อโฆษณา: Cost/Chat vs. Cost/Booking vs. Closed ROAS',
                    en: 'Compares per-ad Cost/Chat vs. Cost/Booking vs. true Closed ROAS side-by-side.',
                },
                {
                    th: 'ใช้ `ads_watch_rules` ตรวจจับโฆษณาที่กินงบแต่ไม่เกิดเคสปิดยอดอัตโนมัติ',
                    en: 'Watch rules automatically flag high-spend / high-chat creatives with weak revenue return.',
                },
                {
                    th: 'จัดอันดับคลิป/ครีเอทีฟที่คนดูซ้ำหรือตอบโจทย์ลูกค้าจริงเพื่อส่งต่อทีม Content',
                    en: 'Ranks top retention creatives & search queries to guide production & SEO priorities.',
                },
            ],
        },
    },
]

function StageIcon({ id, className }: { id: StageId; className?: string }) {
    switch (id) {
        case 'sources':
            return <WorkflowIcon className={className} />
        case 'supabase':
            return <DatabaseIcon className={className} />
        case 'claude':
            return <SparklesIcon className={className} />
        case 'mcs':
            return <TrendUpIcon className={className} />
    }
}

function StageContextualPreview({ stageId, locale }: { stageId: StageId; locale: Locale }) {
    if (stageId === 'sources') {
        const schedules = [
            {
                time: '06:21',
                name: 'Facebook & Instagram',
                detail: locale === 'en' ? 'Reach, Inbox & Top Posts' : 'ผู้ติดตาม, แชท & คลิปเด่น',
                dot: 'bg-cyan-400',
            },
            {
                time: '07:30',
                name: 'TikTok · Web · SEO · Maps',
                detail: locale === 'en' ? 'Traffic, Search Queries & Reviews' : 'ทราฟฟิก, คำค้น SEO & รีวิว',
                dot: 'bg-sky-400',
            },
            {
                time: '09:09',
                name: locale === 'en' ? 'Bookings & MCS Sync' : 'นัดหมาย & ยอดขายจริง',
                detail: locale === 'en' ? 'Daily Schedule & Cases' : 'ตารางนัด & เคสปิดยอด',
                dot: 'bg-emerald-400',
            },
            {
                time: '4h',
                name: 'Ad Creative & Video Stats',
                detail: locale === 'en' ? 'Multi-account Snapshots' : 'เก็บสถิติโฆษณาทุก 4 ชม.',
                dot: 'bg-indigo-400',
            },
        ]
        return (
            <div className="space-y-2">
                {schedules.map((item) => (
                    <div
                        key={item.name}
                        className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08]"
                    >
                        <div className="flex items-center gap-2.5 min-w-0">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${item.dot}`} />
                            <div className="min-w-0">
                                <p className="text-xs font-semibold text-white truncate">
                                    {item.name}
                                </p>
                                <p className="text-[10.5px] text-[var(--text-muted)] truncate">
                                    {item.detail}
                                </p>
                            </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-400/25 text-[10.5px] font-mono font-semibold text-cyan-200 shrink-0 inline-flex items-center gap-1">
                            <ClockIcon className="w-3 h-3" />
                            <span>{item.time}</span>
                        </span>
                    </div>
                ))}
                <div className="pt-1 flex items-center justify-between text-[11px] text-emerald-300 font-medium">
                    <span>
                        {locale === 'en'
                            ? 'Automated via n8n Workflows'
                            : 'ทำงานอัตโนมัติผ่าน n8n ทุกวัน'}
                    </span>
                    <span className="font-mono text-[10.5px] text-slate-300">Zero Manual Excel</span>
                </div>
            </div>
        )
    }

    if (stageId === 'supabase') {
        const tables = [
            {
                name: 'public.ad_insights',
                cols: 'platform · campaign_id · ad_id · spend',
                tag: '24,800+ rows',
            },
            {
                name: 'public.ad_creative_4h & video_stats',
                cols: 'creative_id · retention · watch_rules',
                tag: '4h Snapshots',
            },
            {
                name: 'public.seo_query_performance',
                cols: 'search_query · clicks · impressions',
                tag: 'Web & Maps',
            },
            {
                name: 'public.appointment_events & v_sync_alerts',
                cols: 'booking_slot · mcs_sync · sync_health',
                tag: 'MCS & Alerts',
            },
        ]
        return (
            <div className="space-y-2">
                {tables.map((tbl) => (
                    <div
                        key={tbl.name}
                        className="px-3 py-2 rounded-xl bg-white/[0.04] border border-indigo-400/20"
                    >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-[11.5px] font-mono font-bold text-indigo-200 truncate">
                                {tbl.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-[10px] font-semibold text-indigo-200 shrink-0">
                                {tbl.tag}
                            </span>
                        </div>
                        <p className="text-[10.5px] font-mono text-[var(--text-muted)] truncate">
                            {tbl.cols}
                        </p>
                    </div>
                ))}
                <div className="flex items-center gap-2 text-[11px] text-emerald-300 font-medium pt-0.5">
                    <ShieldCheckIcon className="w-4 h-4 shrink-0" />
                    <span>
                        {locale === 'en'
                            ? 'PostgreSQL Data Center · RLS + Read-Only Views'
                            : 'ศูนย์กลาง Supabase · RLS + Read-Only Views'}
                    </span>
                </div>
            </div>
        )
    }

    if (stageId === 'claude') {
        return (
            <div className="space-y-2.5">
                {/* 1. Automated Morning LINE Flex Carousel Snapshot */}
                <div className="p-3 rounded-xl bg-white/[0.05] border border-white/10 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="font-bold text-emerald-300">
                            {locale === 'en'
                                ? 'LINE Flex Cards · Every Morning'
                                : 'การ์ดสรุป LINE · ส่งอัตโนมัติทุกเช้า'}
                        </span>
                        <span className="font-mono text-slate-300">06:21–09:09</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
                        {['FB', 'IG', 'TikTok', 'Web', 'Maps'].map((ch) => (
                            <div
                                key={ch}
                                className="py-1 px-1 rounded-md bg-white/[0.06] border border-white/10 text-slate-200 font-semibold"
                            >
                                {ch}
                            </div>
                        ))}
                    </div>
                    <p className="text-[10.5px] text-[var(--text-secondary)]">
                        {locale === 'en'
                            ? '+ Daily appointment briefing · 7-day trend deltas'
                            : '+ การ์ดรายงานนัดหมายประจำวัน & เทียบค่าเฉลี่ย 7 วัน'}
                    </p>
                </div>

                {/* 2. Executive MCP Live Analysis */}
                <div className="p-3 rounded-xl bg-violet-500/[0.1] border border-violet-400/30 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="font-semibold text-violet-200 inline-flex items-center gap-1.5">
                            <SparklesIcon className="w-3.5 h-3.5 text-violet-300" />
                            <span>
                                {locale === 'en'
                                    ? 'Executive Query via MCP'
                                    : 'ผู้บริหารวิเคราะห์ผ่าน MCP'}
                            </span>
                        </span>
                        <span className="text-emerald-300 font-semibold">Read-Only SQL</span>
                    </div>
                    <p className="text-[11.5px] text-white leading-relaxed">
                        {locale === 'en'
                            ? '“Compare all 10 running ads—which ones drive cheap chats vs. real closed revenue?”'
                            : '“เทียบโฆษณา 10 ตัวล่าสุด ตัวไหนทักแชทดีแต่ปิดน้อย และตัวไหนทำยอดจริงคุ้มสุด?”'}
                    </p>
                </div>
            </div>
        )
    }

    // stageId === 'mcs': Real 10-Ad Attribution Decision Matrix
    const tiers = [
        {
            label:
                locale === 'en'
                    ? '2 Ads · High Inbox (85 chats)'
                    : '2 โฆษณา · แชทเข้าดีมาก (85 แชท)',
            outcome: locale === 'en' ? '12% Close · 1.3x' : 'ปิดยอดน้อย 12% · 1.3x',
            barWidth: 'w-[28%]',
            barClass: 'bg-amber-400/85',
            badgeClass: 'text-amber-300',
        },
        {
            label:
                locale === 'en'
                    ? '2 Ads · Fewer Chats (24 chats)'
                    : '2 โฆษณา · แชทน้อยกว่า (24 แชท)',
            outcome: locale === 'en' ? '54% Close · 5.2x' : 'ยอดปิดสูงสุด 54% · 5.2x',
            barWidth: 'w-[90%]',
            barClass: 'bg-gradient-to-r from-emerald-400 to-cyan-400',
            badgeClass: 'text-emerald-300',
        },
        {
            label:
                locale === 'en'
                    ? '6 Ads · Testing & Watch Rules'
                    : '6 โฆษณา · ทดสอบ & เฝ้าระวังงบ',
            outcome: locale === 'en' ? 'Auto-monitored' : 'Watch Rules คุมงบ',
            barWidth: 'w-[52%]',
            barClass: 'bg-indigo-400/75',
            badgeClass: 'text-indigo-200',
        },
    ]

    return (
        <div className="space-y-2.5">
            {tiers.map((tier) => (
                <div
                    key={tier.label}
                    className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-1.5"
                >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium text-slate-200 truncate">{tier.label}</span>
                        <span className={`font-bold tabular-nums shrink-0 ${tier.badgeClass}`}>
                            {tier.outcome}
                        </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div className={`h-full rounded-full ${tier.barWidth} ${tier.barClass}`} />
                    </div>
                </div>
            ))}

            <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-between gap-2 text-[11px] font-semibold text-emerald-200">
                <span>
                    {locale === 'en'
                        ? 'Decision: Scale High-Close Ads & Guide Content'
                        : 'นำเสนอผู้บริหาร: ขยายงบตัวปิดสูง & วางแผน Content'}
                </span>
                <span aria-hidden="true">→</span>
            </div>
        </div>
    )
}

export default function MarketingDataPipeline() {
    const { locale, t } = useLanguage()
    const prefersReducedMotion = useReducedMotion()
    const [activeStageId, setActiveStageId] = useState<StageId>('sources')
    const [viewMode, setViewMode] = useState<ViewMode>('executive')

    const activeIndex = PIPELINE_STAGES.findIndex((s) => s.id === activeStageId)
    const activeStage = PIPELINE_STAGES[activeIndex] ?? PIPELINE_STAGES[0]
    const activeCopy = activeStage[viewMode]

    const goToRelativeStage = (delta: -1 | 1) => {
        const nextIdx = (activeIndex + delta + PIPELINE_STAGES.length) % PIPELINE_STAGES.length
        setActiveStageId(PIPELINE_STAGES[nextIdx].id)
    }

    return (
        <section
            id="architecture"
            className="py-16 sm:py-24 relative overflow-hidden bg-[var(--bg-secondary)]/55 border-y border-white/[0.06]"
        >
            <div aria-hidden="true" className="fx-section-beam absolute top-0 left-0 right-0" />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-0 w-80 h-80 bg-cyan-500/10 blur-[140px] rounded-full -translate-x-1/2 -translate-y-1/2"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 w-80 h-80 bg-violet-500/10 blur-[140px] rounded-full translate-x-1/3 translate-y-1/3"
            />

            <div className="container relative z-10">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.5 }}
                    className="section-header"
                >
                    <div className="section-label">{t('pipeline.label')}</div>
                    <h2 className="section-title">{t('pipeline.title')}</h2>
                    <p className="section-description">{t('pipeline.description')}</p>

                    <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.045] border border-white/10 text-xs text-[var(--text-secondary)]">
                        <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>
                            {locale === 'en'
                                ? 'Production Workflow · Company & Client PII Omitted (NDA)'
                                : 'ระบบงานจริง · สงวนชื่อองค์กรและข้อมูลลูกค้าตาม NDA'}
                        </span>
                    </div>
                </motion.div>

                {/* Interactive Architecture Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: 0.08 }}
                    className="max-w-5xl mx-auto"
                >
                    <SpotlightCard
                        className="glass-card p-5 sm:p-8 relative"
                        spotlightColor="rgba(56, 189, 248, 0.14)"
                        borderGlowColor="rgba(129, 140, 248, 0.48)"
                    >
                        {/* Compact Before -> After Transformation Strip */}
                        <div className="grid grid-cols-1 md:grid-cols-11 gap-2.5 items-center mb-5 p-3 rounded-2xl bg-[#070a1a]/80 border border-white/[0.08]">
                            <div className="md:col-span-5 flex items-start gap-2.5 px-2.5 py-1.5 rounded-xl bg-white/[0.025]">
                                <span className="px-2 py-0.5 rounded-md bg-slate-500/20 border border-slate-400/25 text-[10px] font-bold text-slate-300 shrink-0 mt-0.5">
                                    {locale === 'en' ? 'BEFORE' : 'เดิม'}
                                </span>
                                <p className="text-xs text-[var(--text-muted)] leading-snug">
                                    {locale === 'en'
                                        ? 'Checked reports per platform daily & typed into Excel — saw inbox count, missed closed revenue.'
                                        : 'เปิดดูรายงานแยกแพลตฟอร์ม & ลง Excel ทุกวัน — เห็นแค่ยอดทัก ไม่เห็นยอดปิดจริง'}
                                </p>
                            </div>

                            <div
                                aria-hidden="true"
                                className="hidden md:flex md:col-span-1 items-center justify-center text-cyan-300 text-sm font-bold"
                            >
                                →
                            </div>

                            <div className="md:col-span-5 flex items-start gap-2.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/[0.07] border border-emerald-400/20">
                                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-bold text-emerald-300 shrink-0 mt-0.5">
                                    {locale === 'en' ? 'NOW' : 'ปัจจุบัน'}
                                </span>
                                <p className="text-xs text-slate-100 leading-snug">
                                    {locale === 'en'
                                        ? 'n8n middleware → Supabase Data Center → Morning LINE cards & MCP AI revenue analysis.'
                                        : 'n8n เชื่อมกลาง → Supabase Data Center → การ์ด LINE ทุกเช้า + MCP วิเคราะห์ปิดยอดจริง'}
                                </p>
                            </div>
                        </div>

                        {/* Top Control Bar: Perspective Toggle + Step Counter */}
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                            {/* Executive/HR vs IT/Data Switcher */}
                            <div
                                role="tablist"
                                aria-label={
                                    locale === 'en'
                                        ? 'Architecture explanation mode'
                                        : 'มุมมองคำอธิบายระบบ'
                                }
                                className="inline-flex items-center p-1 rounded-full bg-[#090c1d]/90 border border-white/10 gap-1"
                            >
                                {(
                                    [
                                        {
                                            id: 'executive' as ViewMode,
                                            icon: <BriefcaseIcon className="w-3.5 h-3.5" />,
                                            label:
                                                locale === 'en'
                                                    ? 'Executive / HR View'
                                                    : 'มุมมองผู้บริหาร / HR',
                                        },
                                        {
                                            id: 'it' as ViewMode,
                                            icon: <CpuIcon className="w-3.5 h-3.5" />,
                                            label:
                                                locale === 'en'
                                                    ? 'IT / Data View'
                                                    : 'มุมมองสาย IT / Data',
                                        },
                                    ] as const
                                ).map((tab) => {
                                    const selected = viewMode === tab.id
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={selected}
                                            onClick={() => setViewMode(tab.id)}
                                            className={`relative min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                                selected
                                                    ? 'text-white'
                                                    : 'text-[var(--text-muted)] hover:text-white'
                                            }`}
                                        >
                                            {selected && (
                                                <motion.span
                                                    layoutId="pipeline-view-pill"
                                                    transition={{
                                                        type: 'spring',
                                                        stiffness: 360,
                                                        damping: 30,
                                                    }}
                                                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] shadow-md -z-10"
                                                />
                                            )}
                                            {tab.icon}
                                            <span>{tab.label}</span>
                                        </button>
                                    )
                                })}
                            </div>

                            {/* Step Counter & Quick Prev/Next */}
                            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                                <span className="font-mono font-semibold text-slate-300 tabular-nums">
                                    {locale === 'en'
                                        ? `Stage ${activeStage.step} / 04`
                                        : `ขั้นตอน ${activeStage.step} / 04`}
                                </span>
                                <div className="inline-flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => goToRelativeStage(-1)}
                                        aria-label={
                                            locale === 'en' ? 'Previous stage' : 'ขั้นตอนก่อนหน้า'
                                        }
                                        className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/10 hover:bg-white/12 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        ←
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => goToRelativeStage(1)}
                                        aria-label={
                                            locale === 'en' ? 'Next stage' : 'ขั้นตอนถัดไป'
                                        }
                                        className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/10 hover:bg-white/12 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        →
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Interactive 4-Node Flow Diagram */}
                        <div className="relative">
                            {/* Desktop Horizontal Data-Flow Connector Rail (Visible cleanly in card gaps) */}
                            <div
                                aria-hidden="true"
                                className="hidden md:block absolute top-11 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-cyan-400/35 via-indigo-400/45 to-emerald-400/40 pointer-events-none"
                            >
                                {!prefersReducedMotion && (
                                    <motion.div
                                        className="w-16 h-full bg-gradient-to-r from-transparent via-white to-transparent"
                                        animate={{ x: ['0%', '600%'] }}
                                        transition={{
                                            repeat: Infinity,
                                            duration: 3.4,
                                            ease: 'linear',
                                        }}
                                    />
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 relative z-10">
                                {PIPELINE_STAGES.map((stage, idx) => {
                                    const isActive = stage.id === activeStageId
                                    return (
                                        <div key={stage.id} className="relative flex flex-col">
                                            <button
                                                type="button"
                                                aria-pressed={isActive}
                                                onClick={() => setActiveStageId(stage.id)}
                                                className={`group text-left w-full h-full p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
                                                    isActive
                                                        ? stage.activeRingClass
                                                        : 'bg-[#0b0f22] border-white/10 hover:bg-[#101630] hover:border-white/20'
                                                }`}
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-3">
                                                        <div
                                                            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${stage.iconBgClass}`}
                                                        >
                                                            <StageIcon
                                                                id={stage.id}
                                                                className="w-5 h-5"
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-1.5">
                                                            {isActive && (
                                                                <span
                                                                    className="w-2 h-2 rounded-full animate-pulse"
                                                                    style={{
                                                                        backgroundColor:
                                                                            stage.accentHex,
                                                                        boxShadow: `0 0 8px ${stage.accentHex}`,
                                                                    }}
                                                                />
                                                            )}
                                                            <span
                                                                className={`text-xs font-mono font-bold ${stage.stepTextClass}`}
                                                            >
                                                                {stage.step}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                                                        {stage.title[locale]}
                                                    </h3>
                                                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                                                        {stage.subtitle[locale]}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    {stage.chips.map((chip) => (
                                                        <span
                                                            key={chip}
                                                            className={`px-2 py-0.5 rounded-full border text-[10.5px] font-medium ${
                                                                isActive
                                                                    ? stage.chipClass
                                                                    : 'bg-white/[0.04] border-white/10 text-slate-300'
                                                            }`}
                                                        >
                                                            {chip}
                                                        </span>
                                                    ))}
                                                </div>
                                            </button>

                                            {/* Mobile Vertical Connector Arrow */}
                                            {idx < PIPELINE_STAGES.length - 1 && (
                                                <div
                                                    aria-hidden="true"
                                                    className="md:hidden flex justify-center py-1 text-indigo-300/60 text-xs"
                                                >
                                                    ↓
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Interactive Stage Inspector Panel */}
                        <div className="mt-6 pt-6 border-t border-white/10">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={`${activeStage.id}-${viewMode}-${locale}`}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.22 }}
                                    className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
                                >
                                    {/* Left: Tailored Explanation (Executive vs IT) */}
                                    <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 mb-2.5">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${activeStage.chipClass}`}
                                                >
                                                    <span>
                                                        {activeStage.step} ·{' '}
                                                        {activeStage.title[locale]}
                                                    </span>
                                                </span>
                                                <span className="text-xs font-medium text-[var(--text-muted)]">
                                                    {activeCopy.badge[locale]}
                                                </span>
                                            </div>

                                            <h3 className="text-lg sm:text-xl font-bold text-white leading-snug mb-2">
                                                {activeCopy.headline[locale]}
                                            </h3>
                                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                                                {activeCopy.summary[locale]}
                                            </p>

                                            <ul className="space-y-2.5">
                                                {activeCopy.bullets.map((bullet, i) => (
                                                    <li
                                                        key={i}
                                                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed"
                                                    >
                                                        <CheckIcon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                                        <span>{bullet[locale]}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                                            <span className="text-xs text-[var(--text-muted)]">
                                                {locale === 'en'
                                                    ? 'Click any stage card above or step through:'
                                                    : 'คลิกการ์ดด้านบนหรือกดเพื่อดูขั้นตอนถัดไป:'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => goToRelativeStage(1)}
                                                className="min-h-[36px] px-4 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/12 border border-white/12 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                            >
                                                <span>
                                                    {locale === 'en'
                                                        ? 'Next Stage'
                                                        : 'ดูขั้นตอนถัดไป'}
                                                </span>
                                                <ArrowRightIcon className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Right: Live Contextual Preview Panel (NDA-Safe Illustrative Sample) */}
                                    <div className="lg:col-span-5 rounded-2xl bg-[#070a1a]/85 border border-white/10 p-4 flex flex-col gap-3.5">
                                        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
                                            <span className="text-xs font-bold text-white">
                                                {locale === 'en'
                                                    ? 'Stage Output Preview'
                                                    : 'ตัวอย่างผลลัพธ์ของขั้นตอนนี้'}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[10px] font-medium text-[var(--text-muted)]">
                                                {locale === 'en'
                                                    ? 'Sample (NDA-Safe)'
                                                    : 'ข้อมูลจำลอง (ปิด NDA)'}
                                            </span>
                                        </div>

                                        <div className="flex-1 flex flex-col justify-center">
                                            <StageContextualPreview
                                                stageId={activeStage.id}
                                                locale={locale}
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </SpotlightCard>
                </motion.div>
            </div>
        </section>
    )
}
