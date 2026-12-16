import { GlassCard } from "@/components/glass/GlassCard";

export function NeedsAttention({ items }: { items: { id: string; name: string; streak: number }[] }) {
  return (
    <GlassCard className="p-4">
      <h2 className="mb-2 text-sm font-semibold" style={{ color: "var(--fg-muted)" }}>Perlu perhatian</h2>
      {items.length === 0 ? (
        <p>Semua aman. Tidak ada streak yang terancam putus.</p>
      ) : (
        <ul className="space-y-1">
          {items.map((i) => (
            <li key={i.id}>{i.name} — streak {i.streak} hari belum dicentang hari ini</li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
