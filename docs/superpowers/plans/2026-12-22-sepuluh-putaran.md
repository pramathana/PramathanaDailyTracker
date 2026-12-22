# Sepuluh putaran perbaikan, 22 Desember 2026

Urutan: yang melindungi data dulu, lalu kegunaan harian, lalu tampilan dan kecepatan. Format data tetap `version: 1`; file lama tetap terbaca.

| # | Masalah yang ditemukan | Perbaikan | Penjaga |
|---|---|---|---|
| 1 | Dua tab terbuka saling menimpa data; penyimpanan penuh gagal diam-diam; sinkron akan mati saat file GitHub melewati 1 MB | Gabungkan tulisan tab lain sebelum menyimpan; peringatan; baca file besar lewat format raw, tulis JSON ringkas | `safety.test.tsx`, `large.test.ts`, e2e dua tab |
| 2 | Satu ketukan menghapus kebiasaan beserta riwayatnya | Tombol Urungkan 8 detik, tidak membatalkan perubahan lain | `undo.test.ts` |
| 3 | Tugas kemarin yang belum selesai menghilang; tidak bisa merencanakan besok | Tawaran pindah ke hari ini; navigasi sampai 30 hari ke depan | `edit.test.ts`, `today.test.tsx` |
| 4 | Lupa mencatat berarti rangkaian putus | Catat susulan lewat titik hari di Kebiasaan atau tanggal di Hari ini | `habits.test.tsx`, `today.test.tsx` |
| 5 | Salah ketik hanya bisa diperbaiki dengan menghapus; mingguan selalu 3 kali | Edit di tempat; jumlah per pekan bisa diatur | `edit.test.ts`, tes komponen |
| 6 | Menu HP tanpa label, ikon aplikasi lama, nama area bahasa Inggris | Empat menu berlabel + Lainnya; ikon biru laut; area diterjemahkan kecuali yang pernah diganti pengguna | `insight-extra.test.ts`, e2e |
| 7 | Hari kosong dihitung 0% sehingga rata-rata salah; grafik tanpa sumbu | Hari tanpa data dikeluarkan; sumbu, legenda, keberhasilan per kebiasaan, energi vs skor (minimal 3 hari tiap sisi) | `insight-extra.test.ts` |
| 8 | Catatan syukur tidak pernah bisa dibaca lagi | Jurnal syukur; gelembung saat pasang penuh; sapaan memakai nama | tes komponen, e2e |
| 9 | Halaman selain Beranda beda gaya; data tanpa cadangan | Satu gaya kartu dan tombol; pengingat cadangan setelah 14 hari catatan | `contrast.spec.ts`, `backup.test.ts` |
| 10 | Beranda 55 ms per ketukan pada data 3 tahun; offline hanya untuk halaman yang pernah dibuka; 5 galat lint | 8 ms; semua halaman disimpan saat pemasangan, diperbarui tiap deploy; lint bersih | `speed.test.ts`, uji offline manual pada build |
