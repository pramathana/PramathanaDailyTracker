import type { NextConfig } from "next";

// GitHub Pages (project site) melayani di /<nama-repo>; workflow mengisi NEXT_PUBLIC_BASE_PATH.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Penanda versi untuk service worker: tiap deploy memasang ulang cache offline.
const buildId = process.env.GITHUB_SHA?.slice(0, 12) ?? Date.now().toString(36);

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BUILD_ID: buildId },
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
