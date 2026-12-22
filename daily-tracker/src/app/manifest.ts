import type { MetadataRoute } from "next";
import { BASE_PATH } from "@/lib/basePath";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Daily Tracker",
    short_name: "Tracker",
    description: "Tracker harian: tugas, kebiasaan, tujuan, dan keseimbangan hidup.",
    start_url: `${BASE_PATH}/today/`,
    scope: `${BASE_PATH}/`,
    display: "standalone",
    background_color: "#0c2e3e",
    theme_color: "#0c2e3e",
    lang: "id",
    icons: [
      { src: `${BASE_PATH}/icons/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${BASE_PATH}/icons/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${BASE_PATH}/icons/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
