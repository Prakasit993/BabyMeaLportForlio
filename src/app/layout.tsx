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
  title: "System Engineer / Automation Engineer | Business Solution Architect",
  description:
    "Portfolio ของ System Engineer / Automation Engineer | Business Solution Architect - ผู้เชี่ยวชาญด้าน Next.js, AI และ Automation",
  keywords: [
    "Full-stack Developer",
    "AI Engineer",
    "System Engineer",
    "Next.js",
    "Supabase",
    "n8n",
    "Business Automation",
    "Thailand",
  ],
  openGraph: {
    title: "System Engineer / Automation Engineer | Business Solution Architect",
    description:
      "Professional portfolio focused on scalable web apps, realtime dashboards, AI agents, and business automation.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "System Engineer / Automation Engineer Portfolio",
    description:
      "Professional portfolio focused on scalable web apps, realtime dashboards, AI agents, and business automation.",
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
          {/* Ambient Background */}
          <div className="bg-animated" aria-hidden="true">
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
