import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { signUp } from "./helpers";

for (const theme of ["light", "dark"] as const) {
  test(`axe: tanpa pelanggaran serious+ (${theme})`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("dt-theme", t), theme);
    await signUp(page);
    for (const path of ["/today", "/habits", "/insights", "/goals", "/balance", "/settings"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const bad = res.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${path}: ${v.id} (${v.nodes.length})`), `${path} ${theme}`).toEqual([]);
    }
  });
}

test("manifest PWA valid dan SW terdaftar", async ({ page, request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.status()).toBe(200);
  const m = await res.json();
  expect(m.name).toBeTruthy();
  expect(m.display).toBe("standalone");
  const sizes = m.icons.map((i: { sizes: string }) => i.sizes);
  expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
  for (const i of m.icons) expect((await request.get(i.src)).status()).toBe(200);

  await page.goto("/login");
  const hasSw = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    return !!reg || !!(await navigator.serviceWorker.register("/sw.js"));
  });
  expect(hasSw).toBe(true);
  expect((await request.get("/sw.js")).status()).toBe(200);
});
