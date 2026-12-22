import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { RegisterSW } from "@/components/RegisterSW";
import { BASE_PATH } from "@/lib/basePath";

const text = Outfit({ variable: "--font-text", subsets: ["latin"] });

export const metadata: Metadata = {
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  // ikon tab dan iPhone: app/icon.svg, favicon.ico, apple-icon.png. Mengisi `icons` di sini akan menghapus ketiganya.
  appleWebApp: { capable: true, title: "Tracker" },
  title: "Daily Tracker",
  description: "Tracker harian: tugas, kebiasaan, tujuan, dan keseimbangan hidup.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6eef1" },
    { media: "(prefers-color-scheme: dark)", color: "#0c2e3e" },
  ],
};

// Terapkan tema & mode ringan sebelum render pertama agar tidak berkedip.
const themeInit = `(function(){try{var t=localStorage.getItem('dt-theme')||'auto';var d=t==='auto'?matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light':t;document.documentElement.dataset.theme=d;if(localStorage.getItem('dt-perf')==='lite'||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4&&localStorage.getItem('dt-perf')!=='full'))document.documentElement.dataset.perf='lite';}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${text.variable} h-full antialiased`}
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
