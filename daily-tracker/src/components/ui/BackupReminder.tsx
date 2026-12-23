"use client";
import { useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/glass/GlassCard";

export function BackupReminder({ days, onBackup }: { days: number; onBackup: () => void }) {
  const [later, setLater] = useState(false);
  if (later) return null;
  return (
    <GlassCard as="section" className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5 pl-5 pr-4">
      <p className="min-w-56 flex-1">Catatan {days} harimu hanya ada di browser ini. Simpan cadangannya, atau nyalakan <Link href="/settings" className="font-medium underline underline-offset-4">sinkron otomatis</Link>.</p>
      <div className="flex gap-2">
        <button className="btn-primary" onClick={onBackup}>Unduh cadangan</button>
        <button className="btn-plain !min-h-11" onClick={() => setLater(true)}>Nanti</button>
      </div>
    </GlassCard>
  );
}
