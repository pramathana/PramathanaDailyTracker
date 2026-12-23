# Rencana video iklan Daily Tracker (30 detik)

Status: **Tahap 1–6 dikerjakan 23 Desember 2026**, menunggu persetujuan hasil akhir. Tahap 7 (versi mendatar) belum dikerjakan.

## 1. Ringkasan

| Hal | Keputusan |
|---|---|
| Durasi | Tepat 30,0 detik = 1.800 frame pada 60 fps |
| Format utama | Tegak 9:16, 1080×1920, untuk Status WhatsApp, Reels, dan TikTok |
| Format kedua | Mendatar 16:9, 1920×1080, dibuat setelah versi tegak disetujui |
| Suara | Efek suara dan suasana ombak. Tanpa suara orang, tanpa musik |
| Teks | Bahasa Indonesia, pendek, satu gagasan per layar, dengan kata yang disorot |
| Isi layar | Tampilan asli aplikasi dengan data contoh "Dewi", bukan data pribadimu |
| Alat | Playwright untuk mengambil gambar aplikasi, Remotion untuk merangkai video |

**Pesan tunggalnya:** hal kecil yang dikerjakan tiap hari akan menumpuk jadi sesuatu.

**Benang merahnya adalah batu.** Logo aplikasi adalah empat batu bertumpuk di air. Sepanjang video, empat batu jatuh satu per satu ke laut, dan riaknya menjadi pergantian adegan. Di akhir, keempat batu yang tadi jatuh bertemu menjadi logo. Penonton melihat logonya "dibangun" selama 30 detik.

## 2. Papan cerita

Detik dan frame dihitung dari awal video.

| # | Detik | Frame | Yang terlihat | Teks di layar | Sorotan |
|---|---|---|---|---|---|
| 1 | 0,0–2,5 | 0–150 | Laut malam yang tenang. Batu biru tua jatuh dan memecah permukaan di detik 1,5 | "Niatnya banyak." lalu "Jadinya sedikit." | garis bawah tangan pada *sedikit* |
| 2 | 2,5–5,0 | 150–300 | Riak melebar dan malam berubah menjadi pagi. Batu tadi muncul diam di air | "Mulai dari satu hal kecil." | tidak ada |
| 3 | 5,0–9,0 | 300–540 | HP masuk dari bawah menampilkan **Hari ini**. Angka dan batunya keluar dari layar HP dan membesar, lalu kartu jadwal naik. Tiga tugas dicentang, batu terisi, skor naik 40% → 60% → 80% → 100% | "Centang satu per satu." lalu "Hari ini beres." | lingkaran tangan pada 100% |
| 4 | 9,0–12,0 | 540–720 | Batu biru muda jatuh. **Kebiasaan**: titik tabel pekan menyala bergelombang. **Pelacak**: tetes air minum terisi satu per satu | "Kebiasaan baik, terlihat tiap hari." | stabilo pada *tiap hari* |
| 5 | 12,0–14,0 | 720–840 | **Kalender**: tanggal-tanggal muncul beruntun dari kiri atas, kamera mundur sampai satu bulan penuh | "Sebulan dalam satu layar." | tidak ada |
| 6 | 14,0–16,0 | 840–960 | **Jurnal**: lembar dibuka seperti membalik kertas, satu kalimat terketik | "Tulis sebelum lupa." | tidak ada |
| 7 | 16,0–20,0 | 960–1200 | Batu koral jatuh. Tiga kartu bergantian, masing-masing 80 frame: batang **Tujuan** terisi, roda **Keseimbangan** berputar terbuka, grafik **Insight** tergambar | "Kejar tujuan." / "Jaga keseimbangan." / "Baca polanya." | stabilo pada kata pertama tiap kartu |
| 8 | 20,0–22,0 | 1200–1320 | Tombol tema ditekan, gelap menyebar melingkar dari tombolnya seperti di aplikasi asli | "Nyaman siang dan malam." | tidak ada |
| 9 | 22,0–25,5 | 1320–1530 | Batu pasir jatuh. HP dan laptop berdampingan. Tugas dicentang di HP, lalu centang yang sama muncul di laptop | "HP dan laptop, isinya sama." Lalu tiga label (detik 23,9–24,4): "Google Drive", "GitHub", "Bisa offline" | garis bawah pada *isinya sama* |
| 10 | 25,5–30,0 | 1530–1800 | Keempat batu mendarat bertumpuk menjadi logo, satu riak terakhir, lalu diam | "Daily Tracker" / "Gratis. Tanpa iklan." / alamat situs dalam dua baris besar | tidak ada; riak pelan di bawah logo |

Alamat situs tampil penuh minimal 3 detik (diam sejak detik 26,9), supaya sempat dibaca atau difoto.

### Susunan layar versi tegak

```text
┌──────────────────────┐ 0
│  (kosong: tertutup   │
│   nama akun Reels)   │ 220
│  JUDUL BESAR         │
│  satu atau dua baris │ 520
│   ┌──────────────┐   │ 560
│   │              │   │
│   │  layar HP    │   │
│   │  atau kartu  │   │
│   │  yang diperbesar│ │
│   └──────────────┘   │ 1560
│  (kosong: tertutup   │
│   tombol Reels)      │ 1920
└──────────────────────┘
```

- Jarak aman kiri dan kanan: 80 piksel.
- Judul minimal 96 piksel, teks pendukung minimal 48 piksel, sehingga terbaca di HP.
- Setiap adegan punya satu titik perhatian. Kalau judul sedang bergerak, layar HP diam, dan sebaliknya.
- Di HP, centang dan skor tidak pernah tampil dalam satu layar, jadi keduanya dipisah menjadi lapisan besar. Angka skornya hasil hitungan aplikasi, bukan karangan.
- Layar HP utuh hanya dipakai saat perkenalan (adegan 3 dan 9). Adegan lain memperbesar kartunya langsung, karena isi HP utuh terlalu kecil dibaca.

## 3. Apakah semua fitur terlihat?

| Fitur | Adegan |
|---|---|
| Hari ini: tugas, jadwal, skor, batu | 3 |
| Kebiasaan dan tabel pekan | 4 |
| Pelacak (air minum, suasana hati, energi) | 4 |
| Kalender | 5 |
| Jurnal | 6 |
| Tujuan | 7 |
| Keseimbangan | 7 |
| Insight | 7 |
| Tema terang dan gelap | 2, 8 |
| Sinkron HP dan laptop, Google Drive, GitHub | 9 |
| Bisa dipakai offline | 9 (label) |
| Gaya kaca dan tema biru laut | semua |

Ketujuh halaman terlihat. **Yang sengaja tidak dimasukkan:** Urungkan, bola napas, ekspor data, dan pengingat cadangan. Kalau semuanya dipaksakan, tiap adegan tinggal sekitar satu detik dan tidak ada yang teringat.

## 4. Suara

Tanpa musik, irama dibentuk oleh efek suaranya. Batu yang jatuh berperan sebagai "drum" di detik 1,5 / 9,0 / 16,0 / 22,0.

| Detik | Suara | Untuk | Sumber |
|---|---|---|---|
| 0,0–30,0 | ombak pelan, -30 dB, memudar di awal dan akhir | suasana | dibuat sendiri dengan ffmpeg |
| 1,5 · 9,0 · 16,0 · 22,0 | batu masuk air (*plung*), nada naik sedikit tiap kali | batu jatuh | dibuat sendiri dengan ffmpeg |
| 2,5 | desir naik | malam ke pagi | `whoosh.wav` |
| 5,1 | desir | HP masuk | `whoosh.wav` |
| 5,9 · 6,6 · 7,3 | klik | tiga centang | `mouse-click.wav` ditambah nada kayu yang naik (buatan sendiri) |
| 7,57 | denting, bersamaan dengan angka 100% | skor 100% | dibuat sendiri |
| 9,4–10,6 | tujuh letupan kecil, nada naik | titik pekan menyala | dibuat sendiri dengan ffmpeg |
| 10,9–11,7 | lima tetes | air minum terisi | dibuat sendiri dengan ffmpeg |
| 12,0 | kibasan | kalender | `whip.wav` |
| 14,0 | kertas dibalik | jurnal | `page-turn.wav` |
| 14,5–15,6 | ketikan pelan | kalimat jurnal | `mouse-click.wav`, dipercepat dan dipelankan |
| 16,1 · 17,33 · 18,67 | kibasan | tiga kartu | `whip.wav` |
| 20,5 | sakelar | ganti tema | `switch.wav` |
| 22,9 | klik | centang di HP | `mouse-click.wav` |
| 23,6 | denting pelan | centang muncul di laptop | dibuat sendiri |
| 23,9 · 24,2 · 24,4 | tiga letupan | tiga label | dibuat sendiri dengan ffmpeg |
| 25,6 · 25,8 · 26,1 · 26,3 | batu bertumpuk, makin berat | logo terbentuk | dibuat sendiri dengan ffmpeg |
| 26,5 | denting panjang | penutup | dibuat sendiri, nada lebih rendah |

- Berkas `.wav` yang disebut berasal dari koleksi bawaan Remotion (`https://remotion.media/`). Yang dipakai (`mouse-click`, `whoosh`, `whip`, `page-turn`, `switch`) berlisensi Creative Commons 0. `ding.wav` tidak mencantumkan lisensi, jadi diganti buatan sendiri (`video-iklan/ambil/suara.mjs`).
- Target akhir: kenyaringan sekitar -15 LUFS dan puncak maksimal -1 dBTP, supaya tidak pecah di HP.
- Video tetap harus dimengerti tanpa suara, karena banyak orang menonton Status dan Reels dalam keadaan senyap.

## 5. Gaya visual

- **Warna** diambil dari aplikasi:
  - pagi: `#e6eef1` → `#c2d6df`
  - malam: `#0c2e3e` → `#061924`
  - teks: `#0b1b26` di pagi, `#eaf4f8` di malam
  - aksen laut: `#1a7ba5`
- **Empat batu**, dari bawah ke atas: `#2f7598`, `#62b8cf`, `#e39178`, `#c8b48f`. Batu jatuh dengan urutan yang sama.
- **Huruf:** Outfit, sama seperti aplikasi.
- **Sorotan:** coretan tangan (stabilo, garis bawah, lingkaran) dari `@remotion/rough-notation`. Warnanya koral atau pasir, paling banyak satu per adegan.
- **Gerak:** cepat di awal lalu mengendap, memakai `Easing.bezier(0.22, 0.9, 0.3, 1)` yang sama dengan aplikasi.
- **Pergantian adegan:** riak air. Lingkaran membesar dari titik batu jatuh dan membuka adegan berikutnya. Di antara batu, potongan langsung dengan geser pendek.
- **Yang dihindari:** kilat putih, guncangan kamera, efek glitch, dan logo Google. Nama "Google Drive" cukup ditulis sebagai teks.

## 6. Cara membuatnya

### Kenapa dua skill dipakai bersama

| Skill | Dipakai untuk | Catatan |
|---|---|---|
| `video-demo` | Aturan pengambilan gambar: aplikasi versi jadi (bukan server pengembangan), data contoh, jam dikunci, satu adegan dulu lalu berhenti untuk ditinjau, setiap gambar diperiksa mata | **Mesinnya tidak dipakai.** Hasil pengecekan di laptop ini: Windows tidak didukung, dan mesin serta Chromium-nya belum terpasang. Skill itu juga melarang intro dan transisi karena tujuannya video panduan, bukan iklan |
| `remotion-best-practices` | Merangkai adegan, teks, sorotan, gerak, dan suara, lalu mengekspor MP4 | Gerak harus memakai `useCurrentFrame()` dan `interpolate()`. Animasi CSS tidak ikut terekam |

Pengganti mesin rekamnya adalah Playwright, yang sudah terpasang untuk tes aplikasi.

### Gambar diambil per bagian, bukan direkam layarnya

Kartu, centang, dan batang diambil sebagai gambar tajam (skala 3×) dalam keadaan sebelum dan sesudah, lalu digerakkan di Remotion. Alasannya:
- hasilnya tetap tajam saat diperbesar, sedangkan rekaman layar buram;
- waktunya bisa dipaskan ke efek suara sampai ke frame-nya;
- hasilnya selalu sama setiap kali diekspor.

Batu, riak, dan laut digambar ulang di Remotion dari bentuk aslinya di `daily-tracker/src/components/ui/Stones.tsx`.

### Susunan folder

Proyek video terpisah dari aplikasi, jadi situsmu tidak terpengaruh.

```text
D:\DAILY TRACKER\
└── video-iklan\
    ├── ambil\ambil.mjs          mengambil gambar aplikasi dengan Playwright
    ├── public\layar\            hasil gambar aplikasi (PNG)
    ├── public\sfx\              semua efek suara
    ├── src\
    │   ├── Root.tsx             daftar komposisi
    │   ├── Iklan.tsx            urutan 10 adegan + jalur suara
    │   ├── adegan\01Buka.tsx … 10Tutup.tsx
    │   └── bagian\              Laut, Batu, Riak, HP, Laptop, Judul
    └── out\                     hasil MP4 (tidak masuk git)
```

## 7. Langkah pengerjaan

Setiap tahap punya syarat selesai. Tahap 3 adalah titik berhenti untuk menunggu pendapatmu.

- [ ] **Tahap 1: ambil gambar aplikasi**
  - Bangun aplikasi versi jadi dan sajikan di port sendiri (4210).
  - Kunci jam ke Rabu, 16 Desember 2026, 09.00 WIB, supaya kalender punya catatan lama dan rencana ke depan.
  - Isi data contoh dari `daily-tracker/e2e/seed.ts`. Untuk adegan 9, sambungan Google memakai tiruan dari `src/lib/sync/fakeDrive.ts` dan email `dewi@gmail.com`.
  - Ambil: Hari ini (0, 1, 2, 3 centang), Kebiasaan (hari dan pekan), Pelacak, Kalender, Jurnal (kosong dan terisi), Tujuan, Keseimbangan, Insight, versi gelap Hari ini, serta tampilan laptop 1440×900.
  - *Selesai bila:* setiap PNG sudah dilihat, tajam pada ukuran pakai, dan tidak memuat email, nama, atau data asli.

- [ ] **Tahap 2: siapkan proyek Remotion**
  - `npx create-video@latest --yes --blank --no-tailwind video-iklan`
  - Tambah `@remotion/media`, `@remotion/google-fonts`, `@remotion/rough-notation`, dan `@remotion/effects`.
  - Daftarkan komposisi `Iklan` (1080×1920, 60 fps, 1.800 frame) dan tiap adegan sebagai komposisi sendiri supaya bisa diubah di Studio.
  - Buat bagian bersama: Laut, Batu, Riak, HP, Laptop, Judul.
  - *Selesai bila:* Studio terbuka dan laut serta satu batu jatuh sudah bergerak.

- [ ] **Tahap 3: satu adegan contoh, lalu BERHENTI**
  - Kerjakan adegan 3 (Hari ini) sampai jadi, lengkap dengan suara.
  - Kirim MP4 4 detik itu ke kamu.
  - *Selesai bila:* kamu sudah menyetujui gaya teks, kecepatan, ukuran, dan suaranya. Lebih murah mengubah satu adegan daripada sepuluh.

- [ ] **Tahap 4: sembilan adegan lain**
  - Urutan: 1–2, 4–6, 7–8, 9–10. Setelah tiap kelompok, ekspor gambar diam di awal, tengah, dan akhir adegan, lalu periksa.
  - Panjang adegan (frame): 150, 150, 240, 180, 120, 120, 240, 120, 210, 270. Pergantian riak digambar di dalam adegan, bukan dengan transisi yang memotong durasi.
  - *Selesai bila:* total tetap 1.800 frame dan tidak ada teks keluar dari area aman.

- [ ] **Tahap 5: suara**
  - Buat suara sendiri dengan ffmpeg, periksa lisensi yang dari koleksi, lalu pasang menurut tabel di bagian 4.
  - *Selesai bila:* tiap suara jatuh tepat di gerakannya (selisih paling besar 2 frame) dan kenyaringannya sesuai target.

- [ ] **Tahap 6: pemeriksaan akhir dan ekspor**
  - `npx remotion render Iklan out/daily-tracker-iklan-9x16.mp4`
  - Jalankan daftar periksa di bagian 8.
  - *Selesai bila:* semua butir lulus dan kamu menyetujui videonya.

- [ ] **Tahap 7 (setelah disetujui): versi mendatar 16:9**
  - Adegannya sama, tetapi judul di kiri dan layar di kanan. Hasilnya `out/daily-tracker-iklan-16x9.mp4`.

## 8. Daftar periksa hasil

- [ ] `ffprobe` menunjukkan 30,0 detik, 1080×1920, 60 fps, H.264, dan ada suara.
- [ ] Ketujuh halaman terlihat dan bisa dikenali saat video dijeda.
- [ ] Setiap teks tampil diam paling sedikit 0,3 detik per kata.
- [ ] Ditonton di HP dalam keadaan senyap, ceritanya tetap dimengerti.
- [ ] Ditonton sekali jalan, tidak ada bagian yang terasa buru-buru atau kosong.
- [ ] Tidak ada suara orang dan tidak ada musik.
- [ ] Tidak ada data asli, token, atau email asli di gambar mana pun.
- [ ] Alamat situs benar dan terbaca minimal 3 detik.
- [ ] Ukuran berkas di bawah 16 MB supaya mudah dikirim lewat WhatsApp. Bila lebih, buat salinan yang dikompresi.

## 9. Risiko

| Risiko | Penanganan |
|---|---|
| Sepuluh adegan dalam 30 detik terasa terburu-buru | Dinilai di Tahap 4. Yang pertama digabung: adegan 5 dan 6 |
| Efek kaca berubah saat kartu diambil terpisah dari latarnya | Kartu diambil dengan latar transparan, lalu diberi latar laut yang sama di Remotion. Dibuktikan di Tahap 1 |
| WhatsApp dan Instagram mengompresi ulang | Hindari gradasi halus yang bergerak cepat, dan ekspor dengan bitrate tinggi |
| Lisensi suara tidak jelas | Diganti suara buatan sendiri |
| Nama area di data contoh berbahasa Inggris (*Health*, *Mind*) | Diganti nama Indonesia hanya di data contoh video |

## 10. Yang bisa kamu ubah sebelum dikerjakan

Kalau tidak ada catatan, nilai di kolom tengah yang dipakai.

| Pilihan | Rencana sekarang | Alternatif |
|---|---|---|
| Format pertama | Tegak 9:16 | Mendatar 16:9 lebih dulu |
| Musik | Tidak ada | Musik instrumental pelan bebas royalti |
| Kalimat pembuka | "Niatnya banyak. Jadinya sedikit." | "Hari sibuk, tapi apa yang beres?" |
| Kalimat penutup | "Gratis. Tanpa iklan." | "Mulai hari ini." |

Kebutuhan tambahan saat dieksekusi: unduhan paket Remotion beserta browser bawaannya. Ruang kosong di drive D (212 GB) lebih dari cukup, dan Node serta ffmpeg sudah terpasang.
