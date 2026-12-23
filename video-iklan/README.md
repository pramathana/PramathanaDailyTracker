# Video iklan Daily Tracker

Rencana dan papan cerita: `docs/superpowers/plans/2026-12-23-video-iklan-30-detik.md`.

```powershell
npm install
npm run dev                                          # buka Remotion Studio
bash ekspor.sh                                       # ekspor iklan 30 detik lengkap (sekitar 8 menit)
```

- `ambil/ambil.mjs <folder build>`: mengambil gambar aplikasi dengan data contoh `ambil/data.mjs`. Build aplikasinya tanpa `NEXT_PUBLIC_BASE_PATH`.
- `ambil/ambil-lain.mjs <folder build>`: gambar untuk adegan 4–9. `bash cek.sh <nama> <frame,frame,...>`: lembar contoh beberapa frame.
- `src/Suara.tsx`: semua bunyi dan waktunya. `ambil/cek_suara.py`: mengukur apakah bunyi tepat di gambarnya.
- `ambil/suara.mjs`: membuat efek suara. Sumber unduhan dan lisensinya ditulis di awal berkas.
- Jangan menjalankan dua ekspor sekaligus; keduanya berebut cache yang sama.
