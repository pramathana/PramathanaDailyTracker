import type { CSSProperties, ReactNode } from "react";
import { Img, staticFile } from "remotion";

/** Kartu kaca seperti di aplikasi. */
export const Kaca: React.FC<{ x: number; y: number; w: number; h: number; sudut?: number; children?: ReactNode; style?: CSSProperties }> = ({ x, y, w, h, sudut = 70, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: sudut, background: "rgb(255 255 255 / 0.62)", backdropFilter: "blur(30px)", boxShadow: "inset 0 0 0 3px rgb(255 255 255 / 0.85), 0 40px 80px -40px rgb(8 54 80 / 0.5)", ...style }}>{children}</div>
);

export type Kotak = { x: number; y: number; w: number; h: number };

/** Sepotong gambar kartu. `k` dalam ukuran CSS aplikasi, `s` skalanya di video, `penuh` ukuran gambar utuhnya. */
export const Potong: React.FC<{ gambar: string; penuh: { w: number; h: number }; k?: Kotak; s: number; style?: CSSProperties }> = ({ gambar, penuh, k = { x: 0, y: 0, w: penuh.w, h: penuh.h }, s, style }) => (
  <div style={{ position: "absolute", left: k.x * s, top: k.y * s, width: k.w * s, height: k.h * s, overflow: "hidden", ...style }}>
    <Img src={staticFile(`layar/${gambar}.png`)} style={{ position: "absolute", left: -k.x * s, top: -k.y * s, width: penuh.w * s, height: penuh.h * s, maxWidth: "none" }} />
  </div>
);

/** Gambar "isi" menyapu menggantikan "kosong" dari kiri ke kanan. */
export const Sapu: React.FC<{ nama: string; penuh: { w: number; h: number }; k?: Kotak; s: number; p: number }> = ({ nama, penuh, k = { x: 0, y: 0, w: penuh.w, h: penuh.h }, s, p }) => {
  const w = k.w * p;
  return (
    <>
      {w < k.w && <Potong gambar={`${nama}-kosong`} penuh={penuh} s={s} k={{ ...k, x: k.x + w, w: k.w - w }} />}
      {w > 0 && <Potong gambar={`${nama}-isi`} penuh={penuh} s={s} k={{ ...k, w }} />}
    </>
  );
};
