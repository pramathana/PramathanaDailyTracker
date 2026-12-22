import { GlassCard } from "@/components/glass/GlassCard";
import { Icon } from "@/components/glass/Icon";

export function NeedsAttention({ items }: { items: { id: string; name: string; streak: number; unit: string }[] }) {
  return (
    <GlassCard as="section" className="p-5">
      <h2 className="card-title mb-3">Perlu perhatian</h2>
      {items.length === 0 ? (
        <p>Semua aman. Tidak ada rangkaian yang terancam putus.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3">
              <span style={{ color: "var(--warm)" }}><Icon name="flame" /></span>
              <span className="min-w-0 wrap-anywhere"><span className="font-medium">{i.name}</span>
                <span className="muted block text-sm">Sudah {i.streak} {i.unit} berturut-turut, belum selesai {i.unit === "hari" ? "hari ini" : "pekan ini"}.</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
