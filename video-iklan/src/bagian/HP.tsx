import { CanvasImage, staticFile } from "remotion";

/** Bingkai HP berisi satu gambar layar. `asli` = ukuran layar aplikasinya, `skala` = ketajaman gambarnya. */
export const HP: React.FC<{ layar: string; lebar: number; malam?: boolean; asli?: [number, number]; skala?: number }> = ({ layar, lebar, malam = false, asli = [390, 844], skala = 3 }) => (
  <div style={{ width: lebar, height: (lebar * asli[1]) / asli[0], borderRadius: lebar * 0.12, outline: `${lebar * 0.026}px solid ${malam ? "#02090d" : "#0b1b26"}`, boxShadow: `0 ${lebar * 0.09}px ${lebar * 0.16}px -${lebar * 0.05}px rgb(8 54 80 / 0.55)`, overflow: "hidden", position: "relative" }}>
    <CanvasImage src={staticFile(layar)} width={asli[0] * skala} height={asli[1] * skala} style={{ width: "100%", height: "100%", display: "block" }} />
  </div>
);

/** Bingkai laptop berisi gambar layar 800×500. `lebar` = lebar layarnya. */
export const Laptop: React.FC<{ layar: string; lebar: number }> = ({ layar, lebar }) => {
  const b = lebar * 0.018;
  return (
    <div style={{ width: lebar, position: "relative" }}>
      <div style={{ height: (lebar * 500) / 800, borderRadius: `${lebar * 0.016}px ${lebar * 0.016}px 4px 4px`, outline: `${b}px solid #0b1b26`, overflow: "hidden", boxShadow: "0 60px 90px -50px rgb(8 54 80 / 0.6)" }}>
        <CanvasImage src={staticFile(layar)} width={2400} height={1500} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: -lebar * 0.055, right: -lebar * 0.055, top: (lebar * 500) / 800 + b, height: lebar * 0.028, borderRadius: `3px 3px ${lebar * 0.03}px ${lebar * 0.03}px`, background: "linear-gradient(180deg, #dfe8ec, #9fb4be)" }} />
    </div>
  );
};
