import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Daily Tracker",
    short_name: "Tracker",
    description: "Tracker harian: tugas, kebiasaan, tujuan, dan keseimbangan hidup.",
    start_url: "/today",
    scope: "/",
    display: "standalone",
    background_color: "#15232e",
    theme_color: "#15232e",
    lang: "id",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
