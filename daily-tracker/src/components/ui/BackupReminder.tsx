"use client";
import { useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/glass/GlassCard";
import { googleClientId, inAppBrowser } from "@/lib/sync/googleAuth";

const LATER_KEY = "dt-backup-later";
const WEEK = 7 * 86_400_000;

export function BackupReminder({ days, onBackup, onGoogle }: { days: number; onBackup: () => void; onGoogle: () => void }) {
  const [later, setLater] = useState(() => Date.now() - Number(localStorage.getItem(LATER_KEY)) < WEEK);
  if (later) return null;
  const google = googleClientId() !== "" && !inAppBrowser(navigator.userAgent);
  const snooze = () => {
    try { localStorage.setItem(LATER_KEY, String(Date.now())); } catch { /* penyimpanan penuh: cukup ditutup untuk kali ini */ }
    setLater(true);
  };
  return (
    <GlassCard as="section" className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5 pl-5 pr-4">
      <p className="min-w-56 flex-1">
        Catatan {days} harimu hanya ada di browser ini.{" "}
        {google
          ? <>Simpan ke Google Drive supaya tidak hilang dan bisa dibuka di perangkat lain. <Link href="/settings" className="font-medium underline underline-offset-4">Cara lain</Link></>
          : <>Simpan cadangannya, atau nyalakan <Link href="/settings" className="font-medium underline underline-offset-4">sinkron otomatis</Link>.</>}
      </p>
      <div className="flex gap-2">
        {google
          ? <button className="btn-primary" onClick={onGoogle}>Simpan ke Google Drive</button>
          : <button className="btn-primary" onClick={onBackup}>Unduh cadangan</button>}
        <button className="btn-plain !min-h-11" onClick={snooze}>Nanti</button>
      </div>
    </GlassCard>
  );
}
