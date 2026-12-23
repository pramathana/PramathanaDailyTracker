import type { Metadata } from "next";
import { GoogleReturn } from "@/components/sync/GoogleReturn";

export const metadata: Metadata = { title: "Menyambungkan · Daily Tracker", robots: { index: false }, referrer: "no-referrer" };

/** Tujuan kembali setelah login Google. Alamatnya terdaftar di Google Cloud, jadi jangan dipindah. */
export default function GooglePage() {
  return <GoogleReturn />;
}
