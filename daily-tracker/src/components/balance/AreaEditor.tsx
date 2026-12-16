"use client";
import { useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import type { Area } from "./LifeWheel";

export type AreaActions = {
  create: (a: { name: string; color: string }) => Promise<void>;
  rename: (id: string, name: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const PALETTE = ["#5ad1a0", "#8f7cf0", "#f0c36a", "#6aa9f0", "#f08fa8", "#f0a56a", "#7fd4e6", "#c28ff0"];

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
    <GlassCard className="space-y-3 p-4">
      <h2 className="font-medium">Area hidup</h2>
      <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
        Menghapus area memindahkan tujuan dan kebiasaannya ke &ldquo;Tanpa area&rdquo;.
      </p>
      <ul className="space-y-2">
        {areas.map((a) => (
          <li key={a.id} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: a.color }} aria-hidden />
            <input aria-label={`Nama ${a.name}`} defaultValue={a.name} className="field !mt-0 flex-1"
              onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== a.name) void actions.rename(a.id, v); }} />
            <button className="glass-pill !px-2" aria-label={`Hapus ${a.name}`} onClick={() => void actions.remove(a.id)}>✕</button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="flex items-end gap-2">
        <label className="flex-1 text-sm">Area baru
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button className="btn-primary">Tambah area</button>
      </form>
    </GlassCard>
  );
}
