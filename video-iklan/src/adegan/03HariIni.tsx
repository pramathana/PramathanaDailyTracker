import { Circle } from "@remotion/rough-notation";
import { AbsoluteFill, CanvasImage, staticFile, useCurrentFrame } from "remotion";
import { Batu } from "../bagian/Batu";
import { fontFamily, geser, POP } from "../bagian/gaya";
import { HP } from "../bagian/HP";
import { Judul } from "../bagian/Judul";
import { Laut } from "../bagian/Laut";
import ukuran from "../../ambil/ukuran.json";

/** Frame saat tiap tugas dicentang, dan saat angka di layar pertama kali menunjukkan 100%. */
const CENTANG = [54, 96, 138];
const PENUH = 154;

const HP_LEBAR = 760, HP_X = 160, HP_Y = 560;
const KE_HP = HP_LEBAR / 390;
const KARTU = { x: 80, y: 900, lebar: 920 };
const S = KARTU.lebar / ukuran.card[0].w;
const BATU = { x: 640, y: 500, lebar: 370 };
const ANGKA = { x: 104, y: 590, huruf: 204 };

/** Kartu dipotong per baris (di sela garis pemisah), supaya tiap centang hanya mengubah barisnya sendiri. */
const batas = [0, ...ukuran.rows[0].map((r) => r.row.y - 3), ukuran.card[0].h];

const Potongan: React.FC<{ keadaan: number; atas: number; bawah: number; kiri?: number; kanan?: number }> = ({ keadaan, atas, bawah, kiri = 0, kanan = ukuran.card[0].w }) => (
  <div style={{ position: "absolute", left: kiri * S, top: atas * S, width: (kanan - kiri) * S, height: (bawah - atas) * S, overflow: "hidden" }}>
    <CanvasImage src={staticFile(`layar/jadwal-${keadaan}.png`)} width={1098} height={792} style={{ position: "absolute", left: -kiri * S, top: -atas * S, width: KARTU.lebar, height: ukuran.card[0].h * S }} />
  </div>
);

const Kartu: React.FC = () => {
  const f = useCurrentFrame();
  const w = ukuran.card[0].w;
  const selesai = CENTANG.filter((c) => f >= c).length;
  return (
    <div style={{ position: "absolute", left: KARTU.x, top: KARTU.y, width: KARTU.lebar, height: ukuran.card[0].h * S, translate: `0px ${geser(f, 36, 54, 1080, 0)}px`, borderRadius: 28 * S, background: "rgb(255 255 255 / 0.62)", backdropFilter: "blur(30px)", boxShadow: "inset 0 0 0 3px rgb(255 255 255 / 0.85), 0 40px 80px -40px rgb(8 54 80 / 0.5)" }}>
      <Potongan keadaan={selesai} atas={0} bawah={batas[1]} />
      {CENTANG.map((c, i) => {
        const sapu = geser(f, c, c + 16) * w; // garis coret menyapu dari kiri ke kanan
        return (
          <div key={c}>
            {sapu < w && <Potongan keadaan={i} atas={batas[i + 1]} bawah={batas[i + 2]} kiri={sapu} />}
            {sapu > 0 && <Potongan keadaan={i + 1} atas={batas[i + 1]} bawah={batas[i + 2]} kanan={sapu} />}
          </div>
        );
      })}
      {CENTANG.map((c, i) => {
        const t = ukuran.rows[0][i].tick;
        const p = geser(f, c, c + 26);
        if (f < c || p >= 1) return null;
        const d = t.w * S * (1 + p * 1.9);
        return <div key={c} style={{ position: "absolute", left: (t.x + t.w / 2) * S - d / 2, top: (t.y + t.h / 2) * S - d / 2, width: d, height: d, borderRadius: "50%", border: `${10 * (1 - p)}px solid #2c7781`, opacity: 1 - p }} />;
      })}
    </div>
  );
};

/** Penanda sentuhan: turun ke centang, menekan, lalu pindah ke baris berikutnya. */
const Jari: React.FC = () => {
  const f = useCurrentFrame();
  const pos = ukuran.rows[0].map((r) => ({ x: KARTU.x + (r.tick.x + r.tick.w / 2) * S, y: KARTU.y + (r.tick.y + r.tick.h / 2) * S }));
  const y = pos[0].y + geser(f, 72, 90) * (pos[1].y - pos[0].y) + geser(f, 114, 132) * (pos[2].y - pos[1].y);
  const x = pos[0].x + geser(f, 42, 53, 190, 0);
  const tekan = CENTANG.reduce((n, c) => n + geser(f, c - 5, c) - geser(f, c + 1, c + 9), 0);
  return <div style={{ position: "absolute", left: x - 48, top: y - 48, width: 96, height: 96, borderRadius: "50%", background: "rgb(11 27 38 / 0.2)", border: "4px solid rgb(255 255 255 / 0.95)", boxShadow: "0 10px 26px rgb(8 54 80 / 0.35)", scale: String(1 - tekan * 0.24), opacity: geser(f, 42, 48) - geser(f, 143, 151) }} />;
};

export const HariIni: React.FC = () => {
  const f = useCurrentFrame();
  const keluar = geser(f, 30, 54); // angka dan batu meninggalkan layar HP, tepat dari tempatnya
  const naik = geser(f, 0, 26, 1500, 0);
  const skor = Math.round(40 + 20 * CENTANG.reduce((n, c, i) => n + geser(f, c, c + (i === 2 ? 26 : 18)), 0));
  const lompat = CENTANG.map((c) => geser(f, c + 2, c + 9) - geser(f, c + 9, c + 24, 0, 1, POP));
  const pesta = [0, 1, 2, 3].map((i) => { const c = PENUH - 4 + (3 - i) * 3; return geser(f, c, c + 8) - geser(f, c + 8, c + 26, 0, 1, POP); });

  const asalBatu = { x: HP_X + ukuran.hero.batu.x * KE_HP, y: HP_Y + ukuran.hero.batu.y * KE_HP + naik, k: (ukuran.hero.batu.w * KE_HP) / BATU.lebar };
  const asalAngka = { x: HP_X + ukuran.hero.angka.x * KE_HP, y: HP_Y + ukuran.hero.angka.y * KE_HP + naik, k: (60 * KE_HP) / ANGKA.huruf };
  const antara = (a: number, b: number) => a + (b - a) * keluar;

  return (
    <AbsoluteFill name="Hari ini">
      <Laut awal={300} />
      {/* riak besar saat semuanya beres */}
      {[0, 14].map((d) => {
        const p = geser(f, PENUH + d, PENUH + d + 60);
        return p > 0 && <div key={d} style={{ position: "absolute", left: BATU.x + BATU.lebar / 2 - 1100 * p, top: BATU.y + 292 - 420 * p, width: 2200 * p, height: 840 * p, borderRadius: "50%", border: "5px solid #1a7ba5", opacity: 0.38 * (1 - p) }} />;
      })}
      <div style={{ position: "absolute", left: HP_X, top: HP_Y, translate: `0px ${naik + geser(f, 29, 47, 0, 1500, (t) => t * t)}px`, opacity: 1 - geser(f, 32, 45) }}><HP layar={f < 30 ? "layar/hari-ini-hp.png" : "layar/hari-ini-hp-kosong.png"} lebar={HP_LEBAR} /></div>

      <div style={{ position: "absolute", left: 0, top: 0, width: BATU.lebar, transformOrigin: "0 0", translate: `${antara(asalBatu.x, BATU.x)}px ${antara(asalBatu.y, BATU.y)}px`, scale: String(antara(asalBatu.k, 1)), opacity: f < 30 ? 0 : 1 }}>
        <Batu isi={[1, 1, geser(f, CENTANG[2], CENTANG[2] + 24), 0.5 * (geser(f, CENTANG[0], CENTANG[0] + 24) + geser(f, CENTANG[1], CENTANG[1] + 24))]}
          lompat={[pesta[0] * 16, pesta[1] * 13, lompat[2] * 7 + pesta[2] * 9, (lompat[0] + lompat[1]) * 6 + pesta[3] * 5]} riak={Math.sin(f / 26)} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, fontFamily, fontWeight: 700, fontSize: ANGKA.huruf, lineHeight: 1, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums", color: "#0b1b26", whiteSpace: "nowrap", transformOrigin: "0 0", translate: `${antara(asalAngka.x, ANGKA.x)}px ${antara(asalAngka.y, ANGKA.y)}px`, scale: String(antara(asalAngka.k, 1)), opacity: f < 30 ? 0 : 1 }}>
        <Circle color="#e39178" strokeWidth={11} padding={{ top: 2, right: -20, bottom: -4, left: -20 }} progress={geser(f, PENUH + 6, PENUH + 34)}>{skor}%</Circle>
      </div>

      <Kartu />
      <Jari />
      <Judul baris={["Centang", "satu per satu."]} masuk={8} keluar={PENUH - 12} />
      <Judul baris={["Hari ini", "beres."]} masuk={PENUH} />
    </AbsoluteFill>
  );
};
