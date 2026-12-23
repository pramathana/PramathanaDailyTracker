import fs from "node:fs";
import { vi } from "vitest";

/** Menjalankan public/sw.js dengan lingkungan tiruan dan mengembalikan penangan "fetch"-nya. */
function loadWorker() {
  const on: Record<string, (e: unknown) => void> = {};
  const self = { registration: { scope: "https://x.github.io/app/" }, addEventListener: (t: string, f: (e: unknown) => void) => { on[t] = f; } };
  new Function("self", "location", "caches", "fetch", fs.readFileSync("public/sw.js", "utf8"))(
    self, { href: "https://x.github.io/app/sw.js?v=1", origin: "https://x.github.io" }, {}, () => new Promise(() => {}));
  return on.fetch;
}

it("alamat kembali dari login Google (berisi token) tidak ditangani dan tidak masuk cache; halaman lain iya", () => {
  const handle = loadWorker();
  const visit = (url: string) => { const respondWith = vi.fn(); handle({ request: { method: "GET", mode: "navigate", url }, respondWith }); return respondWith.mock.calls.length; };
  expect(visit("https://x.github.io/app/google/#access_token=RAHASIA")).toBe(0);
  expect(visit("https://x.github.io/app/today/")).toBe(1);
});
