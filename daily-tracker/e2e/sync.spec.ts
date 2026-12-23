import { test, expect, type Page, type BrowserContext } from "@playwright/test";

/** Fake GitHub Contents API shared by "devices" (contexts). */
function installFakeGitHub(ctxs: BrowserContext[]) {
  const store = { content: null as string | null, sha: 0, puts: 0, lastAuth: "" };
  const handler = async (route: import("@playwright/test").Route) => {
    const req = route.request();
    const url = req.url();
    store.lastAuth = req.headers()["authorization"] ?? "";
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,PUT,OPTIONS" };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const json = (status: number, body: unknown) => route.fulfill({ status, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify(body) });
    if (/\/repos\/[^/]+\/[^/]+(\?|$)/.test(url) && !url.includes("/contents/")) return json(200, {});
    if (req.method() === "GET") {
      if (store.content === null) return json(404, { message: "Not Found" });
      return json(200, { content: Buffer.from(store.content).toString("base64"), sha: `s${store.sha}` });
    }
    const body = JSON.parse(req.postData() ?? "{}");
    if (store.content !== null && body.sha !== `s${store.sha}`) return json(409, {});
    store.content = Buffer.from(body.content, "base64").toString("utf8");
    store.sha++; store.puts++;
    return json(200, { content: { sha: `s${store.sha}` } });
  };
  ctxs.forEach((c) => c.route("https://api.github.com/**", handler));
  return { store };
}

async function connect(page: Page) {
  await page.goto("/settings");
  await page.getByRole("radio", { name: "GitHub" }).check({ force: true });
  await page.getByLabel("Repo data").fill("dewi/data-tracker");
  await page.getByLabel("Token GitHub").fill("github_pat_TEST");
  await page.getByRole("button", { name: "Sambungkan" }).click();
  await expect(page.locator("main").getByText(/Tersinkron/)).toBeVisible({ timeout: 15000 });
}

test("dua perangkat berbagi data lewat GitHub", async ({ browser }) => {
  const phone = await browser.newContext();
  const laptop = await browser.newContext();
  const gh = installFakeGitHub([phone, laptop]);
  const p1 = await phone.newPage();
  const p2 = await laptop.newPage();

  // HP: buat tugas lalu sambungkan
  await p1.goto("/today");
  await p1.getByLabel("Tugas baru").fill("Lari pagi");
  await p1.getByRole("button", { name: "Tambah tugas" }).click();
  await expect(p1.getByRole("checkbox", { name: "Lari pagi" })).toBeVisible();
  await connect(p1);
  expect(gh.store.puts).toBeGreaterThan(0);
  expect(gh.store.lastAuth).toBe("Bearer github_pat_TEST");
  expect(gh.store.content).toContain("Lari pagi");
  expect(gh.store.content).not.toContain("github_pat_TEST"); // token tidak pernah masuk file data

  // Laptop: sambungkan → tugas dari HP muncul
  await connect(p2);
  await p2.goto("/today");
  await expect(p2.getByRole("checkbox", { name: "Lari pagi" })).toBeVisible();

  // Laptop menambah tugas → tersinkron → HP melihatnya setelah sinkron
  await p2.getByRole("button", { name: "Tulis tugas baru" }).click();
  await p2.getByLabel("Tugas baru").fill("Baca buku");
  await p2.getByRole("button", { name: "Tambah tugas" }).click();
  await expect.poll(() => gh.store.content ?? "", { timeout: 15000 }).toContain("Baca buku");
  await p1.goto("/settings");
  await p1.getByRole("button", { name: "Sinkron sekarang" }).click();
  await expect(p1.locator("main").getByText(/Tersinkron/)).toBeVisible();
  await p1.goto("/today");
  await expect(p1.getByRole("checkbox", { name: "Baca buku" })).toBeVisible();

  await phone.close();
  await laptop.close();
});

test("token salah menampilkan pesan, data lokal tetap utuh", async ({ page, context }) => {
  await context.route("https://api.github.com/**", (r) =>
    r.fulfill({ status: r.request().method() === "OPTIONS" ? 204 : 401, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,PUT,OPTIONS", "content-type": "application/json" }, body: "{}" }));
  await page.goto("/today");
  await page.getByLabel("Tugas baru").fill("Tetap ada");
  await page.getByRole("button", { name: "Tambah tugas" }).click();
  await page.goto("/settings");
  await page.getByRole("radio", { name: "GitHub" }).check({ force: true });
  await page.getByLabel("Repo data").fill("dewi/data-tracker");
  await page.getByLabel("Token GitHub").fill("salah");
  await page.getByRole("button", { name: "Sambungkan" }).click();
  await expect(page.getByText(/Token ditolak GitHub/)).toBeVisible({ timeout: 15000 });
  await page.goto("/today");
  await expect(page.getByRole("checkbox", { name: "Tetap ada" })).toBeVisible();
});

test("ekspor lalu impor memindahkan data; hapus semua data mengosongkan", async ({ page }) => {
  await page.goto("/today");
  await page.getByLabel("Tugas baru").fill("Bawa pindah");
  await page.getByRole("button", { name: "Tambah tugas" }).click();
  await page.goto("/settings");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Ekspor data (JSON)" }).click()]);
  const path = await dl.path();
  const fs = await import("node:fs");
  expect(fs.readFileSync(path!, "utf8")).toContain("Bawa pindah");

  await page.getByLabel(/Ketik HAPUS/).fill("HAPUS");
  await page.getByRole("button", { name: "Hapus semua data" }).click();
  await page.goto("/today");
  await expect(page.getByText(/Belum ada tugas/)).toBeVisible();

  await page.goto("/settings");
  await page.getByLabel("Impor data (JSON)").setInputFiles(path!);
  await expect(page.getByText("Data berhasil digabungkan.")).toBeVisible();
});
