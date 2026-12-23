import { loadFont } from "@remotion/google-fonts/Outfit";
import { Easing, interpolate } from "remotion";

export const { fontFamily } = loadFont("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });

/** Lengkung gerak yang sama dengan aplikasi: cepat di awal, lalu mengendap. */
export const EASE = Easing.bezier(0.22, 0.9, 0.3, 1);
export const POP = Easing.bezier(0.34, 1.45, 0.5, 1);

/** Dari a ke b di antara dua frame, diam di luar itu. */
export const geser = (frame: number, dari: number, sampai: number, a = 0, b = 1, easing = EASE) =>
  interpolate(frame, [dari, sampai], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
