# Rencana gambar iklan Daily Tracker (tegak, nuansa 3D)

Status: **selesai 23 Desember 2026.** Hasil: `gambar-iklan/out/daily-tracker-iklan-2160x3840.png` dan `daily-tracker-iklan-1080x1920.png`.

**Tambahan:** versi 4:5 untuk feed Instagram, `daily-tracker-iklan-1080x1350.png`. Adegannya sama, tetapi bingkainya disusun ulang. Nama dan keterangan sebaris, alamat satu baris di bawahnya, dan tanpa ruang kosong untuk tombol Reels.

### Yang berubah dari rencana saat pengerjaan

- **Kedua kartu kaca ada di kanan.** Di kiri, kartu minum air menutupi tulisan "Rabu".
- **Gambar batu di layar HP dihapus** (hanya di gambar iklan, bukan di aplikasi). Batu 3D-nya tidak cukup menutupinya, jadi tampak dobel. Tulisan dan angka di layar tidak diubah.
- **Pencahayaan realistis berjalan di laptop ini**, jadi cara cadangan tidak dipakai.
- **Pemasangan memakai Bun**, karena npm tetap gagal walau dengan folder sementara terpisah.

## 1. Ringkasan

| Hal | Usulan |
|---|---|
| Jumlah | Satu gambar |
| Ukuran | Tegak 9:16. Berkas utama 2160×3840, ditambah versi ringan 1080×1920 |
| Dipakai untuk | Status WhatsApp, Instagram Story, dan sampul Reels atau TikTok |
| Nuansa | Pagi di laut yang tenang, cahaya lembut, bahan kaca dan batu halus |
| Isi layar | Tampilan asli aplikasi dengan data contoh "Dewi", bukan data pribadimu |
| Cara | Adegan 3D sungguhan (Three.js) memakai tangkapan layar asli, lalu tulisannya ditambahkan di atasnya |

**Pesan tunggalnya:** hal kecil yang dikerjakan tiap hari akan menumpuk jadi sesuatu. Ini sama dengan pesan videonya, supaya keduanya terasa satu kampanye.

## 2. Konsep: "HP muncul dari laut"

Sebuah HP berdiri agak miring dan muncul dari permukaan laut yang tenang. Layarnya menampilkan halaman **Hari ini** dengan skor **100%**. Di depannya berdiri empat batu 3D besar yang bertumpuk, seolah keluar dari layar. Riak air melebar dari kaki batu, dan dua kartu kaca melayang di samping HP.

```text
┌────────────────────────────┐ 0
│   (kosong: tertutup        │
│    nama akun Story/Reels)  │ 220
│  Sedikit demi sedikit,     │
│  jadi bukit.               │ 470
│     ╭─────────────╮        │ 500
│ ╭───┴────╮      ╭─┴──────╮ │
│ │ Air    │      │ 30 hari│ │  ← dua kartu kaca:
│ │ 8 / 8  │      │  ╱╲╱▔  │ │    minum air dan grafik
│ ╰───┬────╯      ╰─┬──────╯ │
│     │ 100%        │        │
│     │ Kebiasaan 4/4 (pasir)│
│     │ Pelacak 1/1  (koral) │  ← empat batu 3D,
│     │ Tugas 1/1 (biru muda)│    digeser ke kanan
│     │ Jadwal 2/2 (biru tua)│
│~~~~~╰~~~~~~~~~~~~~~~~~~~~~~│ 1130 permukaan air
│       Daily Tracker        │ 1170
│    Gratis. Tanpa iklan.    │
│      [ alamat situs ]      │ 1550
│   (air dan riak saja:      │
│    tertutup tombol Reels)  │ 1920
└────────────────────────────┘
```

Angka posisi di sketsa adalah perkiraan. Angka pastinya dikunci saat draf.

Alasan tiap pilihan:

- **HP setengah terendam.** Bagian atas layar, yang berisi skor dan batu, jadi bisa tampil jauh lebih besar. Bagian bawah layar yang ramai tersembunyi di air.
- **Batu 3D berdiri tepat di depan gambar batu di layar.** Batu yang sama jadi tidak terlihat dua kali, dan terkesan melompat keluar dari aplikasi. Tumpukannya digeser ke kanan supaya angka 4/4, 1/1, 1/1, 2/2 di layar tidak tertutup.
- **Hanya dua kartu melayang**, di samping area tanggal dan sapaan, sebagian besar di luar tepi HP. Kalau semua fitur ditampilkan, tidak ada yang menonjol.
- **Miringnya HP sedikit saja**, sekitar 12–15 derajat, supaya terasa 3D tetapi layarnya tetap terbaca.

### Urutan yang dilihat mata

1. Judul
2. Batu dan angka 100%
3. Nama aplikasi dan alamat situs

Kartu kaca hanya pelengkap. Tulisan kecil di dalamnya tidak harus terbaca di HP.

## 3. Tulisan

| Bagian | Teks |
|---|---|
| Judul | **Sedikit demi sedikit, jadi bukit.** |
| Nama | Daily Tracker |
| Keterangan | Gratis. Tanpa iklan. |
| Alamat | `pramathana.github.io/PramathanaDailyTracker` (dua baris, huruf besar-kecilnya harus persis) |

Judulnya memelesetkan peribahasa "sedikit demi sedikit, lama-lama menjadi bukit", dan tumpukan batunya langsung menggambarkan maksudnya.

Judul cadangan:
- "Hal kecil tiap hari, menumpuk jadi sesuatu."
- "Mulai dari satu hal kecil." (sama dengan kalimat di video)

Tidak ada bintang penilaian, jumlah pengguna, atau testimoni, karena datanya memang tidak ada.

## 4. Gaya visual

- **Latar pagi:** `#e6eef1` → `#d6e3e9` → `#c2d6df`, sama seperti aplikasi.
- **Empat batu**, dari bawah ke atas: `#2f7598`, `#62b8cf`, `#e39178`, `#c8b48f`. Permukaannya halus dan sedikit mengilap seperti batu basah. Batu paling atas berbintik.
- **Bentuk batu** mengikuti tumpukan di layar aplikasi. `icon.svg` tidak dijadikan acuan karena hanya berisi tiga batu dengan warna lain.
- **Kaca:** kartu buram seperti es dengan tepi terang, sesuai gaya Glass UI aplikasi.
- **Cahaya:** satu cahaya utama yang lembut dari kiri atas, cahaya tipis dari belakang untuk tepi HP dan batu, serta bayangan halus di air.
- **Huruf:** Outfit, sama seperti aplikasi. Warna teks `#0b1b26`.
- **Yang dihindari:** neon, latar ungu, partikel berlebihan, dan logo merek lain.

## 5. Bahan dari proyek ini

Semua ada di `video-iklan/public/layar/` dan hanya dibaca, tidak diubah.

| Bahan | Untuk | Catatan |
|---|---|---|
| `tema-terang.png` | Layar HP | Skor 100%, semua batu terisi |
| `tren-isi.png` | Kartu kaca 1 | Grafik 30 hari yang naik sampai 100% di "Hari ini", cocok dengan skor di layar dan dengan judulnya |
| `air-8.png` | Kartu kaca 2 | Minum air 8 dari 8 |

- Kedua kartu berlatar tembus pandang, jadi perlu alas kaca buram supaya tulisannya terbaca.
- `jadwal-3.png` tidak dipakai. Kartunya bertuliskan "3/3", sedangkan layar HP menulis "Jadwal 2/2", jadi akan terlihat seperti kesalahan.
- `pekan-isi.png` tidak dipakai. Isinya tercentang sampai Minggu tanggal 20, padahal layar HP menunjukkan Rabu tanggal 16.

## 6. Skill

Tiga skill ini sudah saya buka dan baca:

| Skill | Keputusan | Alasan |
|---|---|---|
| `threejs-materials` | **Dipakai, utama** | Panduan bahan kaca, batu mengilap, dan pantulan untuk adegan 3D |
| `lookdev` | **Dipakai sebagian** | Dipakai untuk menyetel sudut kamera, cahaya, dan posisi sambil melihat hasilnya. Setelannya disimpan supaya gambar akhir bisa dibuat ulang persis sama |
| `image-generation` | **Prinsipnya saja** | Panduan komposisi dan cahaya foto produknya berguna, tetapi gambarnya tidak dibuat dengan AI (lihat bagian 7) |

Skill lain yang rencananya dibuka saat pengerjaan: `threejs-lighting` untuk cahaya dan `threejs-textures` untuk memasang tangkapan layar.

## 7. Cara yang dipertimbangkan

| Cara | Kelebihan | Kekurangan |
|---|---|---|
| **A. Adegan 3D Three.js + tangkapan layar asli (disarankan)** | 3D sungguhan, tampilan aplikasi dan alamat situs tepat, mudah diubah, gratis | Butuh beberapa kali penyetelan supaya cahayanya bagus |
| B. Gambar AI lewat Canva | Cepat, bisa tampak sangat realistis | Tulisan dan tampilan aplikasi berisiko berubah atau salah eja, dan tangkapan layar harus diunggah ke layanan luar |
| C. Blender | Kualitas 3D paling tinggi | Belum terpasang di laptop ini, dan prosesnya paling berat |

## 8. Langkah setelah disetujui

1. **Uji mesin.** Buat folder baru `gambar-iklan/`, pasang `three` dan `three-gpu-pathtracer`, lalu periksa apakah kartu grafis Intel Arc benar-benar terpakai.
2. **Susun adegan** dengan bentuk sederhana untuk mengunci sudut kamera dan tata letak.
3. **Pasang bahan dan cahaya:** layar HP, batu, kaca, air, riak.
4. **Tambahkan tulisan** di atas gambar 3D sebagai teks biasa, bukan bentuk 3D, supaya tajam dan pasti benar.
5. **Kirim draf 1080×1920, lalu berhenti** untuk ditinjau.
6. **Perbaiki sesuai masukan**, lalu buat berkas akhir 2160×3840 dan 1080×1920.

`daily-tracker/` dan `video-iklan/` tidak disentuh.

### Risiko

- **Pencahayaan paling realistis (*path tracing*) belum pernah diuji di laptop ini.** Kalau terlalu lambat atau gagal, saya memakai cara Three.js biasa dengan pantulan dan bayangan lembut. Hasilnya tetap 3D, hanya cahayanya sedikit kurang alami.
- **Tempat penyimpanan sementara npm sempat bermasalah** saat saya memeriksa versi paket. Pemasangan akan memakai folder sementara terpisah, tanpa `--force`.
- **Warna layar bisa bergeser** karena pencahayaan 3D. Gambar layar akan dikecualikan dari pengaturan cahaya supaya warnanya tetap sama dengan aplikasi.

## 9. Syarat selesai

- [x] Judul, nama, dan alamat terbaca saat gambar diperkecil ke lebar 360 piksel.
- [x] Alamat sama persis, huruf demi huruf, dan membuka aplikasinya.
- [x] Tulisan di layar HP tidak rusak, dan angka 100% terlihat jelas.
- [x] Isi penting berada di antara 220 dan 1560 piksel dari atas (pada ukuran 1080×1920), dengan jarak kiri-kanan minimal 80 piksel.
- [x] Batu terlihat menapak: ada bayangan dan sentuhan dengan air, tidak melayang.
- [x] Tidak ada bintik kasar, tepi bergerigi, atau gradasi bergaris saat diperbesar 100%.
