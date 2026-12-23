import { test, expect, type BrowserContext, type Page } from "@playwright/test";
import { FakeDrive } from "../src/lib/sync/fakeDrive";

/** Google tiruan untuk beberapa perangkat. Login asli Google tidak pernah dipanggil. */
async function installGoogle(...ctxs: BrowserContext[]) {
  const drive = new FakeDrive();
  const g = { drive, logins: [] as URLSearchParams[], refuseQuiet: false, cancel: false };
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PATCH,OPTIONS" };
  for (const c of ctxs) {
    await c.route("https://accounts.google.com/**", (route) => {
      const u = new URL(route.request().url());
      if (!u.pathname.includes("/auth")) return route.fulfill({ status: 204 });
      const q = u.searchParams;
      g.logins.push(q);
      const token = `ya29.uji${g.logins.length}`;
      const fail = q.get("prompt") === "none" && g.refuseQuiet ? "interaction_required" : g.cancel ? "access_denied" : null;
      if (!fail) drive.tokens = new Set([...drive.tokens, token]);
      const hash = new URLSearchParams(fail ? { error: fail, state: q.get("state")! } : { state: q.get("state")!, access_token: token, token_type: "Bearer", expires_in: "3599", scope: q.get("scope")! });
      return route.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(`${q.get("redirect_uri")}#${hash}`)})</script>` });
    });
    await c.route("https://www.googleapis.com/**", (route) => {
      const r = route.request();
      if (r.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      const res = drive.handle({ method: r.method(), url: r.url(), auth: r.headers()["authorization"] ?? null, body: r.postData() });
      return route.fulfill({ status: res.status, headers: { ...cors, "content-type": "application/json" }, body: res.body });
    });
  }
  return g;
}

const synced = (page: Page) => expect(page.locator("main").getByText(/^Tersinkron/)).toBeVisible({ timeout: 15000 });
async function signIn(page: Page) {
  await page.goto("/settings");
  await page.getByRole("button", { name: "Masuk dengan Google" }).click();
  await synced(page);
}
/** Formulir terbuka sendiri bila belum ada tugas. */
async function addTask(page: Page, title: string) {
  const field = page.getByRole("textbox", { name: "Tugas baru" });
  const open = page.getByRole("button", { name: "Tulis tugas baru" });
  await expect(field.or(open).first()).toBeVisible();
  if (!(await field.isVisible())) await open.click();
  await field.fill(title);
  await page.getByRole("button", { name: "Tambah tugas" }).click();
  await expect(page.getByRole("checkbox", { name: title })).toBeVisible();
}
const expire = (page: Page) => page.evaluate(() => localStorage.setItem("dt-sync", JSON.stringify({ ...JSON.parse(localStorage.getItem("dt-sync")!), expiresAt: 0 })));

test("masuk dengan Google di dua perangkat: data sama, token tidak bocor ke alamat atau berkas", async ({ browser }) => {
  const phone = await browser.newContext();
  const laptop = await browser.newContext();
  const g = await installGoogle(phone, laptop);
  const p1 = await phone.newPage();
  const p2 = await laptop.newPage();
  await p1.goto("/today");
  await addTask(p1, "Lari pagi");
  await signIn(p1);
  await expect(p1).toHaveURL(/\/settings\/?$/);
  await expect(p1.getByText("dewi@gmail.com")).toBeVisible();
  await signIn(p2);
  await p2.goto("/today");
  await expect(p2.getByRole("checkbox", { name: "Lari pagi" })).toBeVisible();
  await addTask(p2, "Baca buku");
  await expect.poll(() => g.drive.files[0]?.content ?? "", { timeout: 15000 }).toContain("Baca buku");
  await p1.goto("/today");
  await expect(p1.getByRole("checkbox", { name: "Baca buku" })).toBeVisible({ timeout: 15000 });
  expect(g.drive.files).toHaveLength(1);
  expect(g.drive.files[0].content).not.toContain("ya29");
  expect(g.logins[0].get("scope")).toBe("https://www.googleapis.com/auth/drive.file");
  await phone.close();
  await laptop.close();
});

test("dibuka lagi setelah login habis: diperpanjang sendiri dan kembali ke halaman semula", async ({ page, context }) => {
  const g = await installGoogle(context);
  await signIn(page);
  await expire(page);
  await page.goto("/journal");
  await expect.poll(() => g.logins.length, { timeout: 15000 }).toBe(2);
  expect(g.logins[1].get("prompt")).toBe("none");
  expect(g.logins[1].get("login_hint")).toBe("dewi@gmail.com");
  await expect(page).toHaveURL(/\/journal\/?$/);
  await expect(page.getByText("Tersinkron", { exact: true })).toBeVisible({ timeout: 15000 });
});

test("Google menolak perpanjangan: ada pemberitahuan, tidak bolak-balik, dan catatan terkirim setelah masuk lagi", async ({ page, context }) => {
  const g = await installGoogle(context);
  await signIn(page);
  await expire(page);
  g.refuseQuiet = true;
  await page.goto("/today");
  const toast = page.getByRole("status").filter({ hasText: "Masuk lagi ke Google" });
  await expect(toast).toBeVisible({ timeout: 15000 });
  await addTask(page, "Belum terkirim");
  const before = g.logins.length;
  expect(before).toBe(2);
  await page.reload();
  await expect(toast).toBeVisible({ timeout: 15000 });
  expect(g.logins.length).toBe(before);
  await toast.getByRole("button", { name: "Masuk" }).click();
  await expect.poll(() => g.drive.files[0].content, { timeout: 15000 }).toContain("Belum terkirim");
  await expect(page).toHaveURL(/\/today\/?$/);
  await expect(toast).toBeHidden();
});

test("login dibatalkan: dijelaskan, data tetap ada; alamat /google/ palsu ditolak", async ({ page, context }) => {
  const g = await installGoogle(context);
  await page.goto("/today");
  await addTask(page, "Tetap ada");
  g.cancel = true;
  await page.goto("/settings");
  await page.getByRole("button", { name: "Masuk dengan Google" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "dibatalkan" })).toBeVisible();
  await page.getByRole("button", { name: "Kembali ke Pengaturan" }).click();
  await expect(page.getByRole("button", { name: "Masuk dengan Google" })).toBeVisible();

  await page.goto("/google/#access_token=curian&state=asal&expires_in=3599&scope=https://www.googleapis.com/auth/drive.file");
  await expect(page.getByRole("alert").filter({ hasText: "tidak dimulai dari aplikasi" })).toBeVisible();
  expect(page.url()).not.toContain("curian");
  expect(await page.evaluate(() => localStorage.getItem("dt-sync"))).toBeNull();
  await page.goto("/today");
  await expect(page.getByRole("checkbox", { name: "Tetap ada" })).toBeVisible();
});

test("pengguna baru di HP: diingatkan setelah 3 hari, masuk dari kartu itu, dan diberi tahu saat Drive penuh", async ({ page, context }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const g = await installGoogle(context);
  await page.goto("/today");
  await addTask(page, "Hari ini");
  // tiga hari dengan tugas selesai
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem("dt-data")!);
    const t = d.tasks[0];
    d.tasks = [0, 1, 2].map((n) => ({ ...t, id: `t${n}`, title: `Tugas ${n}`, done: true, date: new Date(Date.parse(t.date) - n * 864e5).toISOString().slice(0, 10) }));
    localStorage.setItem("dt-data", JSON.stringify(d));
  });
  await page.reload();
  await page.getByRole("button", { name: "Simpan ke Google Drive" }).click();
  await expect.poll(() => g.drive.files.length, { timeout: 15000 }).toBe(1);
  await expect(page).toHaveURL(/\/today\/?$/);
  await expect(page.getByRole("button", { name: "Simpan ke Google Drive" })).toBeHidden();

  g.drive.deny = (r) => (r.method === "PATCH" ? { status: 403, body: JSON.stringify({ error: { errors: [{ reason: "storageQuotaExceeded" }] } }) } : null);
  await addTask(page, "Saat penuh");
  await page.getByRole("link", { name: "Periksa" }).click({ timeout: 15000 });
  await expect(page.getByRole("alert").filter({ hasText: "penuh" })).toBeVisible({ timeout: 15000 });
});
