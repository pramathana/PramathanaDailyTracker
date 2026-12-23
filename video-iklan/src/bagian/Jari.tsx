/** Penanda sentuhan. `tekan` 0–1. */
export const Jari: React.FC<{ x: number; y: number; tekan: number; tampak: number; d?: number }> = ({ x, y, tekan, tampak, d = 96 }) => (
  <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", background: "rgb(11 27 38 / 0.2)", border: "4px solid rgb(255 255 255 / 0.95)", boxShadow: "0 10px 26px rgb(8 54 80 / 0.35)", scale: String(1 - tekan * 0.24), opacity: tampak }} />
);

/** Lingkaran yang membesar dan hilang di titik yang baru ditekan. `p` 0–1. */
export const Letup: React.FC<{ x: number; y: number; d: number; p: number; warna?: string }> = ({ x, y, d, p, warna = "#2c7781" }) => {
  if (p <= 0 || p >= 1) return null;
  const r = d * (1 + p * 1.9);
  return <div style={{ position: "absolute", left: x - r / 2, top: y - r / 2, width: r, height: r, borderRadius: "50%", border: `${10 * (1 - p)}px solid ${warna}`, opacity: 1 - p }} />;
};
