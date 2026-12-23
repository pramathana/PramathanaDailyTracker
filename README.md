# Daily Tracker

Tracker harian (tugas, kebiasaan, tujuan tahunan, keseimbangan hidup, insight) dengan tampilan Glass UI bertema biru laut.
Tanpa login, tanpa backend, tanpa Docker. Data tersimpan di browser dan bisa disinkronkan ke repo GitHub milikmu sendiri.

**Langsung pakai:** https://pramathana.github.io/PramathanaDailyTracker/

Siapa pun boleh memakainya. Data tiap orang terpisah: tersimpan di browser masing-masing, dan hanya dikirim ke repo GitHub yang kamu sambungkan sendiri.

## Halaman
- **Hari ini**: tumpukan batu yang terisi seiring selesai, strip pekan (pilih hari untuk mencatat susulan atau merencanakan), kemajuan per area, jadwal berjam, pelacak, kebiasaan, dan rencana 7 hari ke depan.
- **Kalender**: satu bulan penuh dengan tugas dan skor tiap hari, plus sorotan bulan ini.
- **Kebiasaan**: tampilan Hari, Pekan (tabel tujuh hari), dan Ide kebiasaan siap pakai.
- **Jurnal**: satu lembar per hari, tersimpan sendiri.
- **Tujuan, Keseimbangan, Insight**: kemajuan setahun, roda enam area hidup, dan tren.

Semua penghapusan bisa diurungkan selama 8 detik. Setelah sekali dibuka, semua halaman bisa dipakai tanpa internet.
Perpindahan halaman, tab, hari, dan menu beranimasi; mengikuti setelan "kurangi gerakan" di perangkat.
Tema terang/gelap ada di kanan atas; efek kaca Ringan (untuk perangkat lambat) di Pengaturan.

## Sinkron dengan GitHub (HP ↔ laptop)
Tanpa sinkron, data hanya ada di satu browser. Dengan sinkron, data disimpan di repo GitHub **privat** milikmu dan isinya sama di semua perangkat. Yang dibutuhkan hanya akun GitHub gratis.

### 1. Buat repo privat untuk data
Buka [halaman repo baru](https://github.com/new?name=tracker-data&visibility=private). Nama `tracker-data` dan pilihan *Private* sudah terisi.
1. Pastikan pilihannya **Private**. Aplikasi menolak repo publik karena jurnalmu bisa terbaca semua orang.
2. Nyalakan **Add README**, supaya branch `main` langsung ada.
3. Klik **Create repository**.

### 2. Buat token
Token adalah kunci yang mengizinkan aplikasi menulis ke repo tadi. Buka [halaman token baru](https://github.com/settings/personal-access-tokens/new?name=Daily+Tracker&description=Sinkron+data+Daily+Tracker&expires_in=365&contents=write). Nama, masa berlaku, dan izinnya sudah terisi.
1. Di **Repository access**, pilih **Only select repositories**, lalu pilih `tracker-data` saja.
2. Di **Permissions**, pastikan **Contents** tertulis **Read and write**.
3. Klik **Generate token**, lalu salin tokennya (diawali `github_pat_`). GitHub hanya menampilkannya sekali.

### 3. Sambungkan
1. Buka aplikasinya, lalu masuk ke **Pengaturan → Sinkron GitHub**.
2. Isi **Repo data** dengan `username-kamu/tracker-data`. Kolom ini terisi otomatis dengan nama pemilik situs, jadi **ganti dengan username GitHub-mu**.
3. Tempel token, lalu klik **Sambungkan**.

Berhasil bila muncul **Tersinkron** beserta jamnya, dan di repo-mu ada file `daily-tracker/data.json`.

### 4. Sambungkan perangkat lain
Buka alamat yang sama di HP, ulangi langkah 3, lalu pilih *Tambahkan ke layar utama* di menu browser. Pakai token yang sama, atau lebih aman buat satu token per perangkat supaya bisa dicabut satu per satu.

### Setelah tersambung
- Perubahan terkirim sendiri beberapa detik setelah kamu berhenti mengubah sesuatu. Data dari perangkat lain diambil saat aplikasi dibuka.
- Saat offline aplikasi tetap bisa dipakai, dan perubahannya dikirim begitu internet kembali.
- Kalau dua perangkat mengubah hal berbeda, keduanya digabung. Kalau mengubah item yang sama, yang terbaru dipakai. Penghapusan ikut tersinkron.

### Kalau gagal
| Pesan | Penyebab dan solusi |
|---|---|
| Repo tidak ditemukan atau token tidak punya akses | Nama repo salah ketik, masih memakai nama pemilik situs, atau token dibuat untuk repo lain. |
| Token ditolak GitHub atau izinnya kurang | Token kedaluwarsa, tersalin sebagian, atau **Contents** belum *Read and write*. Buat token baru, klik **Putuskan**, lalu sambungkan lagi. Data di perangkat tidak hilang. |
| Repo ini publik | Ubah repo menjadi privat di **Settings → General → Danger Zone**, atau buat repo privat baru. |
| Tidak bisa terhubung ke GitHub | Periksa internet, lalu klik **Sinkron sekarang**. |

### Keamanan
- Token hanya disimpan di browser perangkat itu (localStorage), dikirim hanya ke `api.github.com`, dan tidak pernah masuk ke file data.
- Jangan sambungkan di perangkat bersama, dan jangan bagikan token ke siapa pun.
- Perangkat hilang? Hapus tokennya di [daftar token](https://github.com/settings/personal-access-tokens).
- Tidak ingin menempel token di situs milik orang lain? Buat situsmu sendiri dengan cara di bawah.

Tidak mau memakai GitHub? Gunakan **Ekspor/Impor data (JSON)** di Pengaturan untuk cadangan atau pindah perangkat.

## Punya situs sendiri (GitHub Pages)
1. Klik **Fork** di kanan atas halaman repo ini.
2. Di repo hasil fork, buka **Settings → Pages**, lalu pilih **Source: GitHub Actions**.
3. Buka tab **Actions** dan izinkan workflow berjalan. Pilih **Deploy ke GitHub Pages → Run workflow**.
4. Setelah selesai, situsmu ada di `https://<username>.github.io/<nama-repo>/`. Setiap push ke `main` akan menguji dan menerbitkannya lagi.

Repo situs boleh publik karena isinya hanya kode. Datamu tetap di repo `tracker-data` yang privat.

## Jalankan di komputer
```powershell
cd daily-tracker
npm install --legacy-peer-deps
npm run dev      # http://localhost:3000
npm test         # unit test
npm run e2e      # uji di browser (Playwright); set E2E_PORT=3000 bila server dev sudah menyala
```
