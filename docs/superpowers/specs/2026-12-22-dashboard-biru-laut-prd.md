# PRD: Dashboard Good Habit, Glass UI Biru Laut

Tanggal: 2026-12-22. Status: diputuskan sendiri oleh Claude atas izin pengguna ("ambil keputusan sebanyak yang kamu butuh").
Melanjutkan [PRD 16 Desember](2026-12-16-daily-tracker-prd.md). Arsitektur local-first + sinkron GitHub di sana tetap berlaku; dokumen ini menggantikan bagian 8 (desain visual) dan menambah modul Dashboard.

## 1. Tujuan dan alasan
Pengguna ingin satu halaman yang enak dibuka setiap hari dan mendorong kebiasaan baik. Aplikasi yang ada sudah bisa mencatat, tetapi datanya tersebar di enam halaman, warnanya ungu pastel, dan pengguna baru disambut halaman kosong.

Hasil yang dicari: buka aplikasi, dalam 5 detik tahu posisi hari ini dan apa langkah berikutnya, lalu mencatatnya tanpa pindah halaman.

## 2. Analisa referensi

Video dipecah menjadi 10, 10, dan 20 frame. Audio tidak ditranskripsi (mesin transkripsi tidak terpasang); semua isi diambil dari gambar.

| Sumber | Yang terlihat | Yang diambil | Yang ditinggalkan |
|---|---|---|---|
| Ref 1 (video 9 dtk) "Life Balance 2027" | Bento kaca **biru laut/teal**; tugas Pagi/Siang/Malam; habit hari ini dengan ikon; air sebagai deretan gelas; slider energi 90%; grafik energi 7 hari; roda Life Balance; habit per area dengan 7 segmen hari | Acuan utama warna dan tata letak; energi; segmen 7 hari; roda | Angka tahunan yang dipajang tanpa aksi |
| Ref 2 (video 7 dtk) dashboard kesehatan | Satu skor besar (86/100, 58%) dengan **kalimat penjelas**; chip status; gauge; sparkline | Skor + satu kalimat yang menjelaskan artinya | Metrik jam tangan (HRV, VO2), karena tidak ada sumber datanya |
| Ref 3 (video 15 dtk) "Yanny Planner" | Gelas air terisi; tombol besar − / +; **geser untuk selesai**; bola napas; roda hidup dengan fokus pekan; "hari tanpa"; Top 10; sidebar berlabel | Geser untuk selesai; − / + dengan bar; latihan napas; sidebar berlabel; wadah berisi air | AI coach, horoskop, kalender jam |
| Gambar 1 (smart home gelap) | Kaca gelap di atas foto; tepi terang tipis; nav pil melayang | Tepi terang, latar punya kedalaman | Foto sebagai latar |
| Gambar 2 (smart home terang) | Kaca putih susu; toggle Terang/Gelap; ring; chip | Tema terang setara, bukan turunan | Bingkai ganda |
| Gambar 3 (Pactwatch) | "Good morning" + "4 things need a decision"; Needs attention; progres per baris | Sapaan dengan ringkasan; daftar yang perlu perhatian | Panel sekunder |

## 3. Keputusan
1. **Perluas aplikasi yang ada**, tidak membuat ulang. Domain, penyimpanan, dan sinkron sudah teruji (143 tes).
2. **Halaman baru `/dashboard`** jadi halaman pembuka dengan nama menu "Beranda". Enam halaman lama tetap ada.
3. **Tema biru laut** untuk Terang (laguna siang) dan Gelap (laut dalam), berlaku di semua halaman.
4. **Elemen khas: pasang laut.** Kartu sapaan adalah wadah kaca; permukaan airnya naik sesuai skor hari ini. Hanya elemen ini yang bergerak sendiri. Kartu lain tenang.
5. **Huruf:** Red Hat Display (judul, angka) dan Red Hat Text (isi).
6. **Data baru hanya satu koleksi: `checkins`** (energi 0-100, suasana hati 1-5, catatan syukur) dengan satu entri per tanggal.
7. **Tidak ada data contoh.** Pengguna baru ditawari kebiasaan baik siap pakai, dipilih sendiri dengan satu ketukan.

Alternatif yang ditolak: membuat ulang dari nol (membuang sinkron yang jalan), dan menjejalkan dashboard ke `/today` (halaman itu fokus pada tugas).

## 4. Isi Dashboard
| Kartu | Isi dan perilaku |
|---|---|
| Pasang hari ini | Sapaan, tanggal, satu kalimat status, skor %, "x dari y selesai", dan langkah berikutnya yang bisa digeser sampai selesai |
| Cek diri | Slider energi, 5 pilihan suasana hati, "Satu hal yang disyukuri" |
| Kebiasaan hari ini | Tiap baris: ikon, nama, streak, 7 segmen pekan ini, dan kontrol sesuai jenis (centang, −/+, atau hitungan hari tanpa) |
| Tugas hari ini | Per Pagi/Siang/Malam, tambah cepat ke waktu sekarang |
| Rangkaian | Streak terpanjang; yang terancam putus ditandai |
| Skor pekan ini, Energi 7 hari | Bar per hari; hari tanpa data dan hari yang belum tiba tidak ditampilkan sebagai 0% |
| Keseimbangan hidup | Roda per area |
| Tujuan tahun ini | 4 teratas dengan progres |
| Konsistensi | Heatmap 12 pekan |
| Napas satu menit | Dimulai pengguna: tarik 4, tahan 4, buang 4 |

Kebiasaan siap pakai: minum air 8 gelas, jalan kaki 20 menit, baca 10 halaman, tidur sebelum jam 11, olahraga 3x sepekan, meditasi 5 menit, tanpa HP sebelum tidur, menabung, telepon keluarga, hari tanpa gula.

## 5. Aturan
- Skor Dashboard harus sama dengan skor `/today` (tugas + kebiasaan harian; mingguan dan "hari tanpa" tidak dihitung).
- "Hari ini" mengikuti zona waktu profil.
- File data lama tanpa `checkins` harus tetap terbuka tanpa kehilangan apa pun; `version` tetap 1.
- Dua perangkat yang disinkronkan tidak boleh menghasilkan area ganda. Area bernama sama digabung dan isinya dipindahkan. (Ini bug pada versi 16 Desember.)
- Teks di atas kaca minimal kontras 4.5:1; fokus keyboard terlihat; semua gestur punya padanan keyboard.
- `prefers-reduced-motion` mematikan gerak; mode Ringan mematikan blur.
- Nyaman di lebar 360 px sampai 1440 px.

## 6. Di luar cakupan
Notifikasi, AI coach, integrasi jam tangan atau kalender, fitur sosial.

## 7. Ukuran berhasil
Semua tes lama tetap lulus; dari data kosong sampai kebiasaan pertama tercatat butuh 2 ketukan; axe tanpa pelanggaran serius di dua tema; build GitHub Pages berhasil.
