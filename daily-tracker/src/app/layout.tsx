import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { RegisterSW } from "@/components/RegisterSW";
import { BASE_PATH } from "@/lib/basePath";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  icons: { apple: `${BASE_PATH}/icons/apple-touch-icon.png` },
  appleWebApp: { capable: true, title: "Tracker" },
  title: "Daily Tracker",
  description: "Tracker harian: tugas, kebiasaan, tujuan, dan keseimbangan hidup.",
};

// Terapkan tema & mode ringan sebelum render pertama agar tidak berkedip.
const themeInit = `(function(){try{var t=localStorage.getItem('dt-theme')||'auto';var d=t==='auto'?matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light':t;document.documentElement.dataset.theme=d;if(localStorage.getItem('dt-perf')==='lite'||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4&&localStorage.getItem('dt-perf')!=='full'))document.documentElement.dataset.perf='lite';}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-full flex flex-col">{children}
        <RegisterSW />
      </body>
    </html>
  );
}
