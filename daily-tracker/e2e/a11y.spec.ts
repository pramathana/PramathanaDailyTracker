import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { seedFilled } from "./seed";

for (const theme of ["light", "dark"] as const) {
  test(`axe: tanpa pelanggaran serious+ (${theme})`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("dt-theme", t), theme);
    await page.goto("/today");
    for (const path of ["/today", "/calendar", "/habits", "/journal", "/goals", "/balance", "/insights", "/settings", "/privacy"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const bad = res.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${path}: ${v.id} (${v.nodes.length})`), `${path} ${theme}`).toEqual([]);
    }
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`axe: semua halaman terisi (${theme})`, async ({ page }) => {
    await seedFilled(page, theme);
    for (const path of ["/today", "/calendar", "/habits", "/journal", "/goals", "/insights"]) {
      await page.goto(path);
      await page.locator('main[aria-busy="false"]').waitFor();
      const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      expect(res.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`), path).toEqual([]);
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

test("ikon web disebut di halaman dan bisa dimuat: tab browser, iPhone, dan aplikasi terpasang", async ({ page, request }) => {
  await page.goto("/today");
  const hrefs = await page.locator('head link[rel="icon"], head link[rel="apple-touch-icon"]').evaluateAll((l) => l.map((x) => ({ rel: x.getAttribute("rel"), href: (x as HTMLLinkElement).href })));
  expect(hrefs.map((h) => h.rel)).toEqual(expect.arrayContaining(["icon", "apple-touch-icon"]));
  expect(hrefs.some((h) => h.href.includes("icon.svg"))).toBe(true);
  for (const h of hrefs) {
    const res = await request.get(h.href);
    expect(res.status(), h.href).toBe(200);
    expect(res.headers()["content-type"], h.href).toMatch(/^image\//);
  }
});
