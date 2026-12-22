# Daily Tracker

Tracker harian (tugas, kebiasaan, tujuan tahunan, keseimbangan hidup, insight) dengan tampilan Glass UI bertema biru laut.
Tanpa login, tanpa backend, tanpa Docker. Data tersimpan di browser dan bisa disinkronkan ke repo GitHub milikmu sendiri.

## Halaman
- **Hari ini**: tumpukan batu yang terisi seiring selesai, strip pekan (pilih hari untuk mencatat susulan atau merencanakan), kemajuan per area, jadwal berjam, pelacak, kebiasaan, dan rencana 7 hari ke depan.
- **Kalender**: satu bulan penuh dengan tugas dan skor tiap hari, plus sorotan bulan ini.
- **Kebiasaan**: tampilan Hari, Pekan (tabel tujuh hari), dan Ide kebiasaan siap pakai.
- **Jurnal**: satu lembar per hari, tersimpan sendiri.
- **Tujuan, Keseimbangan, Insight**: kemajuan setahun, roda enam area hidup, dan tren.

Semua penghapusan bisa diurungkan selama 8 detik. Setelah sekali dibuka, semua halaman bisa dipakai tanpa internet.
Perpindahan halaman, tab, hari, dan menu beranimasi; mengikuti setelan "kurangi gerakan" di perangkat.
Tema terang/gelap ada di kanan atas; efek kaca Ringan (untuk perangkat lambat) di Pengaturan.

## Jalankan di komputer
```powershell
cd daily-tracker
npm install --legacy-peer-deps
npm run dev      # http://localhost:3000
npm test         # unit test
npm run e2e      # uji di browser (Playwright); set E2E_PORT=3000 bila server dev sudah menyala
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
