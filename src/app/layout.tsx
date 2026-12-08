import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Thai } from "next/font/google";
import Providers from "@/components/Providers";
import AmbientMeshCanvas from "@/components/fx/AmbientMeshCanvas";
import CursorGlow from "@/components/fx/CursorGlow";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-thai",
  subsets: ["thai", "latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#070815",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://mybabymeal.com"),
  title: "Prakasit Kangthin | IT Operations, Web & Marketing Data",
  description:
    "Portfolio ของ ประกาศิต กางถิ่น — IT Operations, Web Development (Next.js / PHP / Laravel) และระบบข้อมูลการตลาด + AI Automation",
  keywords: [
    "Prakasit Kangthin",
    "IT Operations",
    "Full-stack Developer",
    "Digital Marketing Data",
    "AI Automation",
    "Next.js",
    "Supabase",
    "n8n",
    "Claude AI",
    "Thailand",
  ],
  openGraph: {
    title: "Prakasit Kangthin | IT Operations, Web & Marketing Data",
    description:
      "Portfolio of Prakasit Kangthin — IT infrastructure, production web systems, Supabase marketing data pipelines, and AI automation.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Prakasit Kangthin | IT, Web & Marketing Data Systems",
    description:
      "Portfolio of Prakasit Kangthin — IT infrastructure, production web systems, Supabase marketing data pipelines, and AI automation.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoSansThai.variable} antialiased selection:bg-indigo-500/30 selection:text-white`}
      >
        <Providers>
          {/* Ambient Background (Hidden on Print) */}
          <div className="bg-animated print:hidden" aria-hidden="true">
            <div className="orb orb-1" />
            <div className="orb orb-2" />
            <div className="orb orb-3" />
          </div>
          <AmbientMeshCanvas />
          <CursorGlow />
          {children}
        </Providers>
      </body>
    </html>
  );
}
