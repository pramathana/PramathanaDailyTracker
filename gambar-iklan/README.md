# Gambar iklan 3D Daily Tracker

Rencana: `docs/superpowers/plans/2026-12-23-gambar-iklan-3d.md`

| Berkas | Isi |
|---|---|
| `src/setelan.js` | Posisi, warna, cahaya, kamera, dan pilihan format (9:16 dan 4:5) |
| `src/adegan.js` | Bentuk dan bahan: HP, batu, kartu, air |
| `tulisan.html` | Judul, nama, keterangan, dan alamat |
| `haluskan.py` | Menghaluskan sisa bintik render (butuh `opencv-python`) |
| `out/daily-tracker-iklan-2160x3840.png` | 9:16, resolusi penuh |
| `out/daily-tracker-iklan-1080x1920.png` | 9:16 untuk Status, Story, dan sampul Reels (diperkecil dari berkas di atas) |
| `out/daily-tracker-iklan-1080x1350.png` | 4:5 untuk feed Instagram |

Butuh `daily-tracker/node_modules` (untuk Playwright) dan tangkapan layar di `video-iklan/public/layar/`.

```sh
bun install
# Draf, sekitar 2 menit
node render.mjs out/draf-3d.png 1080 220
node gabung.mjs out/draf-3d.png out/draf-1.png
# 9:16, sekitar 12 menit
node render.mjs out/akhir-3d.png 2160 200
python haluskan.py out/akhir-3d.png out/akhir-3d-halus.png
node gabung.mjs out/akhir-3d-halus.png out/daily-tracker-iklan-2160x3840.png 2
# 4:5, sekitar 3 menit
node render.mjs out/akhir-3d-4x5.png 1080 400 4x5
python haluskan.py out/akhir-3d-4x5.png out/akhir-3d-4x5-halus.png 270
node gabung.mjs out/akhir-3d-4x5-halus.png out/daily-tracker-iklan-1080x1350.png 1 4x5
```

Mengubah tulisan saja cukup mengulang perintah `gabung.mjs`.
