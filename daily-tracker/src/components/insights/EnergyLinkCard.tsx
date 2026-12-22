import { GlassCard } from "@/components/glass/GlassCard";
import { HIGH_ENERGY, type energyLink } from "@/domain/insights";

export function EnergyLinkCard({ link }: { link: ReturnType<typeof energyLink> }) {
  return (
    <GlassCard as="section" className="p-5">
      <h2 className="card-title">Energi dan skormu</h2>
      {link === null ? (
        <p className="muted mt-1 text-sm">Isi energi di Beranda beberapa hari lagi. Setelah ada minimal 3 hari berenergi tinggi dan 3 hari berenergi rendah, skornya dibandingkan di sini.</p>
      ) : (
        <>
          <p className="muted mb-4 mt-1 text-sm">{summary(link.high.score - link.low.score)}</p>
          <dl className="grid grid-cols-2 gap-3">
            <Side label={`Energi ${HIGH_ENERGY}% ke atas`} {...link.high} />
            <Side label={`Energi di bawah ${HIGH_ENERGY}%`} {...link.low} />
          </dl>
        </>
      )}
    </GlassCard>
  );
}

function summary(diff: number) {
  if (Math.abs(diff) < 5) return "Skormu hampir sama di hari berenergi tinggi maupun rendah.";
  return diff > 0 ? `Skormu ${diff} poin lebih tinggi di hari berenergi tinggi.` : `Skormu justru ${-diff} poin lebih tinggi di hari berenergi rendah.`;
}

const Side = ({ label, score, days }: { label: string; score: number; days: number }) => (
  <div className="inset flex flex-col-reverse justify-end p-4">
    <dt className="text-sm">{label}<span className="muted block">{days} hari</span></dt>
    <dd className="display mb-1 text-3xl font-bold tabular-nums">{score}%</dd>
  </div>
);
