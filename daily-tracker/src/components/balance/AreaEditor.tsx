"use client";
import { useState } from "react";
import { leaveRow } from "@/lib/motion";
import { GlassCard } from "@/components/glass/GlassCard";
import { IconButton } from "@/components/glass/IconButton";
import { areaColor } from "@/lib/color";
import type { Area } from "./LifeWheel";

export type AreaActions = {
  create: (a: { name: string; color: string }) => Promise<void>;
  rename: (id: string, name: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const PALETTE = ["#1787c4", "#d0692f", "#129a86", "#a95fd0", "#a08a1a", "#d9557a"];

export function AreaEditor({ areas, actions }: { areas: Area[]; actions: AreaActions }) {
  const [name, setName] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    setName("");
    await actions.create({ name: n, color: PALETTE[areas.length % PALETTE.length] });
  }
  return (
    <GlassCard className="space-y-3 p-5">
      <h2 className="card-title">Area hidup</h2>
      <p className="muted text-sm">
        Menghapus area memindahkan tujuan dan kebiasaannya ke &ldquo;Tanpa area&rdquo;.
      </p>
      <ul className="grid gap-2 sm:grid-cols-2 sm:gap-x-5">
        {areas.map((a) => (
          <li key={a.id} className="flex items-center gap-2">
            <span className="dot" style={{ background: areaColor(a.color) }} aria-hidden />
            <input aria-label={`Nama ${a.name}`} defaultValue={a.name} key={a.name} maxLength={40} className="field !mt-0 flex-1"
              onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== a.name) void actions.rename(a.id, v); }} />
            <IconButton icon="x" label={`Hapus ${a.name}`} onClick={(e) => leaveRow(e.currentTarget.closest("li"), () => void actions.remove(a.id))} />
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="flex items-end gap-2">
        <label className="flex-1 text-sm">Area baru
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button className="btn-primary shrink-0">Tambah area</button>
      </form>
    </GlassCard>
  );
}
