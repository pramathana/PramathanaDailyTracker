# Daily Tracker

Tracker harian (tugas, kebiasaan, tujuan tahunan, keseimbangan hidup, insight) dengan tampilan Glass UI.
Tanpa login, tanpa backend, tanpa Docker. Data tersimpan di browser dan bisa disinkronkan ke repo GitHub milikmu sendiri.

## Jalankan di komputer
```powershell
cd daily-tracker
npm install --legacy-peer-deps
npm run dev      # http://localhost:3000
npm test         # unit test
npm run e2e      # uji di browser (Playwright)
```

## Deploy ke GitHub Pages
1. Buat repo GitHub (mis. `data-tracker`), lalu push folder ini. Branch utama harus `main`.
2. Di repo itu: **Settings → Pages → Source: GitHub Actions**. Workflow `.github/workflows/deploy.yml` akan menguji dan mem-publish otomatis tiap push ke `main`.
3. Situs ada di `https://<username>.github.io/<nama-repo>/`.

## Menyimpan data di GitHub (sinkron HP ↔ laptop)
1. Buat repo **privat** baru untuk data (mis. `tracker-data`), centang *Add a README*.
2. Buat token: GitHub → Settings → Developer settings → **Fine-grained tokens** → hanya repo `tracker-data`, izin **Contents: Read and write**.
3. Buka situs → **Pengaturan → Sinkron GitHub** → isi `username/tracker-data` dan token → *Simpan & sinkron*.
4. Di HP: buka URL situs, ulangi langkah 3 (tempel token yang sama), lalu "Tambahkan ke layar utama".

Catatan keamanan: token hanya disimpan di localStorage perangkat itu dan tidak pernah masuk file data. Jangan pakai di perangkat bersama. Cabut token di GitHub bila perangkat hilang.
Konflik antar perangkat digabung per item berdasarkan waktu ubah terbaru; penghapusan ikut tersinkron.
Tanpa sinkron, gunakan **Ekspor/Impor JSON** di Pengaturan untuk cadangan atau pindah perangkat.
