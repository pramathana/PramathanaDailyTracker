// Service worker: aplikasi bisa dibuka offline. Data pengguna ada di localStorage, bukan di cache ini.
const CACHE = `dt-app-${new URL(location.href).searchParams.get("v") ?? "dev"}`; // satu cache per deploy
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const PAGES = ["today", "calendar", "habits", "journal", "goals", "balance", "insights", "settings", "dashboard"].map((p) => `${BASE}/${p}/`);

/** Simpan semua halaman beserta skrip, gaya, dan font yang disebut di dalamnya, termasuk halaman yang belum pernah dibuka. */
async function precache() {
  const cache = await caches.open(CACHE);
  const assets = new Set([`${BASE}/icons/icon-192.png`]);
  const collect = (text) => { for (const m of text.matchAll(/\/_next\/static\/[\w\-./~%]+\.(?:js|css|woff2)/g)) assets.add(BASE + m[0]); };
  await Promise.all(PAGES.map(async (url) => {
    const res = await fetch(url, { cache: "reload" });
    if (!res.ok) return;
    collect(await res.clone().text());
    await cache.put(url, res);
  }));
  // satu berkas gagal tidak boleh membatalkan sisanya
  await Promise.all([...assets].map((url) => cache.add(url).catch(() => {})));
}

self.addEventListener("install", (e) => {
  e.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // jangan sentuh api.github.com
  if (url.pathname.startsWith(`${BASE}/google`)) return; // alamat kembali dari login membawa token: jangan pernah disimpan
  const isAsset = url.pathname.startsWith(`${BASE}/_next/static/`) || url.pathname.startsWith(`${BASE}/icons/`);
  if (isAsset) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })),
    );
    return;
  }
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match(`${BASE}/today/`))),
    );
  }
});
