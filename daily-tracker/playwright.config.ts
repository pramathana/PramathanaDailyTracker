import { defineConfig } from "@playwright/test";

// E2E_PORT: pakai server dev yang sudah menyala (Next hanya mengizinkan satu per folder)
const URL = `http://localhost:${process.env.E2E_PORT ?? 3100}`;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  workers: 1,
  use: { baseURL: URL, contextOptions: { reducedMotion: "reduce" } /* gerak diuji khusus di motion.spec.ts */ },
  webServer: {
    command: "npm run dev -- -p 3100",
    url: `${URL}/today`,
    reuseExistingServer: true,
    timeout: 120_000,
    env: { NEXT_TELEMETRY_DISABLED: "1", NEXT_PUBLIC_GOOGLE_CLIENT_ID: "uji.apps.googleusercontent.com" },
  },
});
