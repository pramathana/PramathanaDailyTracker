// Membuat efek suara sendiri dan merapikan yang diunduh. Jalankan: node ambil/suara.mjs
// Sumber unduhan (Creative Commons 0): mouse-click.wav = Pixeliota, freesound.org/s/678248; whoosh.wav = 1bob, freesound.org/s/831936
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/sfx");
const SR = 48000;

/** Menulis WAV stereo 16-bit dengan puncak tertentu (dBFS). f(t) mengembalikan [kiri, kanan]. */
function wav(name, seconds, peakDb, f) {
  const n = Math.round(seconds * SR), v = new Float32Array(n * 2);
  let max = 0;
  for (let i = 0; i < n; i++) { const [l, r] = f(i / SR, i); v[i * 2] = l; v[i * 2 + 1] = r; max = Math.max(max, Math.abs(l), Math.abs(r)); }
  const g = 10 ** (peakDb / 20) / max, b = Buffer.alloc(44 + n * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 4, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 4, 40);
  v.forEach((x, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x * g)) * 32767), 44 + i * 2));
  fs.writeFileSync(path.join(dir, name), b);
}
const TAU = Math.PI * 2;
/** Nada kayu lembut: dasar, nada atas yang cepat hilang, dan ketukan di depan. */
const kayu = (hz) => (t) => { const a = Math.min(1, t / 0.002); const s = a * (Math.sin(TAU * hz * t) * Math.exp(-t * 11) + 0.35 * Math.sin(TAU * hz * 3.93 * t) * Math.exp(-t * 38) + 0.12 * Math.sin(TAU * hz * 9.2 * t) * Math.exp(-t * 90)); return [s, s]; };
wav("nada-1.wav", 0.5, -9, kayu(523.25));
wav("nada-2.wav", 0.5, -9, kayu(659.25));
wav("nada-3.wav", 0.5, -9, kayu(783.99));
wav("denting.wav", 2.2, -6, (t) => {
  const a = Math.min(1, t / 0.003);
  const s = (d) => a * [[1, 1, 2.4], [2.0, 0.45, 3.4], [2.76, 0.28, 5], [5.4, 0.12, 9]].reduce((x, [k, g, q]) => x + g * Math.sin(TAU * 1046.5 * k * (1 + d) * t) * Math.exp(-t * q), 0);
  return [s(0), s(0.0011)];
});
// ombak: derau yang diredam, mengembang dan surut pelan; acaknya dikunci supaya hasilnya selalu sama
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
const st = [0, 0, 0, 0];
wav("ombak.wav", 34, -14, (t) => {
  const swell = 0.45 + 0.35 * Math.sin(TAU * t / 6.5 - 1.2) + 0.2 * Math.sin(TAU * t / 4.1);
  const side = (k) => { const w = rnd(); st[k] += 0.035 * (w - st[k]); st[k + 1] += 0.2 * (w - st[k + 1]); return st[k] * 1.6 + (st[k + 1] - st[k]) * 0.22 * Math.max(0, swell); };
  const g = 0.35 + 0.65 * Math.max(0, swell);
  return [side(0) * g, side(2) * g];
});
// batu masuk air: hentakan rendah, gelembung yang naik, dan percik
const plung = (k) => (t) => {
  const a = Math.min(1, t / 0.002);
  const f0 = 95 * k + 190 * k * Math.exp(-t * 26);
  const thud = Math.sin(TAU * f0 * t) * Math.exp(-t * 13);
  const b = t - 0.055, blub = b > 0 ? Math.sin(TAU * (330 * k * b + 1500 * k * b * b)) * Math.exp(-b * 17) * Math.min(1, b / 0.006) : 0;
  const splash = rnd() * (0.30 * Math.exp(-t * 34) + 0.05 * Math.exp(-t * 6));
  st[0] += 0.42 * (splash - st[0]);
  const s = a * (thud + 0.75 * blub + st[0] * 1.5);
  return [s, s * 0.96 + st[0] * 0.12];
};
[1, 1.12, 1.26, 1.42].forEach((k, i) => { st.fill(0); wav(`plung-${i + 1}.wav`, 1.1, -5, plung(k)); });
const letup = (hz) => (t) => { const s = Math.min(1, t / 0.0015) * Math.sin(TAU * (hz * t + hz * 0.9 * t * t * 4)) * Math.exp(-t * 34); return [s, s]; };
[392, 440, 523.25, 587.33, 659.25, 783.99, 880].forEach((hz, i) => wav(`letup-${i + 1}.wav`, 0.22, -11, letup(hz)));
const tetes = (hz) => (t) => { const s = Math.min(1, t / 0.002) * (Math.sin(TAU * (hz * t + hz * 5.5 * t * t)) * Math.exp(-t * 26) + 0.3 * Math.sin(TAU * hz * 2.4 * t) * Math.exp(-t * 60)); return [s, s]; };
[560, 620, 690, 770, 860].forEach((hz, i) => wav(`tetes-${i + 1}.wav`, 0.3, -10, tetes(hz)));
// batu menumpuk di atas batu: ketukan padat yang makin berat
const tumpuk = (hz) => (t) => { const s = Math.min(1, t / 0.001) * (Math.sin(TAU * hz * t) * Math.exp(-t * 16) + 0.55 * Math.sin(TAU * hz * 2.7 * t) * Math.exp(-t * 42) + 0.35 * Math.sin(TAU * hz * 6.1 * t) * Math.exp(-t * 95) + rnd() * 0.3 * Math.exp(-t * 160)); return [s, s]; };
[210, 185, 160, 135].forEach((hz, i) => wav(`tumpuk-${i + 1}.wav`, 0.5, -5, tumpuk(hz)));
wav("denting-akhir.wav", 3.2, -5, (t) => {
  const a = Math.min(1, t / 0.004);
  const chord = (d) => [[523.25, 0, 1.3, 0.8], [783.99, 0.05, 1.5, 0.6], [1046.5, 0.1, 1.7, 0.5], [1318.5, 0.16, 2.1, 0.32]].reduce((x, [hz, w, q, g]) => (t > w ? x + g * Math.min(1, (t - w) / 0.004) * (Math.sin(TAU * hz * (1 + d) * (t - w)) + 0.2 * Math.sin(TAU * hz * 2.76 * (t - w)) * Math.exp(-(t - w) * 6)) * Math.exp(-(t - w) * q) : x), 0);
  return [a * chord(0), a * chord(0.0012)];
});
// desir naik: malam berganti pagi
st.fill(0);
wav("naik.wav", 1.3, -13, (t) => { const p = Math.min(1, t / 0.75), g = p * p * Math.exp(-Math.max(0, t - 0.75) * 7); const k = 0.03 + 0.32 * p; const s = (j) => { const w = rnd(); st[j] += k * (w - st[j]); st[j + 1] += k * 0.25 * (st[j] - st[j + 1]); return (st[j] - st[j + 1]) * g; }; return [s(0), s(2)]; });
// ketikan: satu bunyi pelan per huruf, waktunya sama dengan gambarnya (lihat KETIK di src/adegan/06Jurnal.tsx)
const tulisan = JSON.parse(fs.readFileSync(path.join(dir, "../../ambil/ukuran-lain.json"), "utf8")).jurnal.tulisan;
const ketuk = [...tulisan].map((c, i) => ({ t: (i * 2.1) / 60, v: c === " " ? 0.6 : 0.8 + 0.2 * Math.sin(i * 7.3), hz: (c === " " ? 900 : 1500) + 260 * Math.sin(i * 3.1) }));
wav("ketik.wav", 1.3, -15, (t) => { let s = 0; const n = rnd(); for (const k of ketuk) { const d = t - k.t; if (d >= 0 && d < 0.04) s += k.v * (0.6 * Math.sin(TAU * k.hz * d) * Math.exp(-d * 190) + n * 0.55 * Math.exp(-d * 260)); } return [s, s]; });
const ff = (...a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const p = (f) => path.join(dir, f);
ff("-i", p("mouse-click.wav"), "-af", "atrim=start=0.1215,asetpts=PTS-STARTPTS,afade=t=out:st=0.2:d=0.05", "-ar", String(SR), "-ac", "2", p("klik.wav"));
ff("-i", p("whoosh.wav"), "-af", "atrim=start=0.028,asetpts=PTS-STARTPTS,asetrate=44100*0.42,aresample=48000,afade=t=out:st=0.2:d=0.09", "-ac", "2", p("desir.wav"));
// whip.wav = JW_Audio, freesound.org/s/838766; page-turn.wav dan switch.wav = kenney.nl. Semuanya Creative Commons 0.
for (const [dari, ke, db] of [["whip.wav", "kibas.wav", -6], ["page-turn.wav", "kertas.wav", -5], ["switch.wav", "sakelar.wav", -5]]) ff("-i", p(dari), "-af", `silenceremove=start_periods=1:start_threshold=-34dB,loudnorm=I=-18:TP=${db}`, "-ar", String(SR), "-ac", "2", p(ke));
console.log(fs.readdirSync(dir).join(" "));
