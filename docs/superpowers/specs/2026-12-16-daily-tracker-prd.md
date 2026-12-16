# PRD — Daily Tracker Website (Glass UI)

Tanggal: 2026-12-16 · Status: DRAFT, menunggu persetujuan · Sumber: analisa `Ref Web/` (3 gambar, 3 video)

## 1. Intent & Why
Web tracker harian pribadi: satu tempat untuk tugas hari ini, kebiasaan, tujuan tahunan, dan keseimbangan hidup, dengan tampilan Glass UI yang menyenangkan dibuka tiap hari. Dipakai banyak orang, tetapi setiap pengguna hanya melihat datanya sendiri, dan bisa diakses dari HP maupun laptop.

## 2. Hasil Analisa Referensi
**Gambar (gaya visual):** kartu frosted glass (blur + tepi tipis translusen + radius besar) di atas latar foto/gradien; pill navigasi melayang; sidebar ikon; gauge/ring melingkar; toggle Light/Dark; sapaan personal; layout bento-grid; panel "Needs attention", progress bar per item, dan timeline "Next 30 days" (gambar 3).
**Video (fungsi):**
- Ref 1 — Life Balance 2027: Today (pagi/siang/malam), Today's habits + grid hari, donut Life Balance per area, grafik energi, habit dikelompokkan (Health/Mind/Money).
- Ref 2 — Dashboard kesehatan: kartu skor besar dengan gauge, sparkline tren, tema gelap-hijau dan terang-krem.
- Ref 3 — Planner 2027: water tracker (gelas terisi), slide-to-complete, counter +/−, breathe, life wheel, Top 10 goals, streak "days without", My week.
**Pola berulang:** greeting + Today, habit tracker, life wheel, skor/gauge, tren, streak, goals tahunan.

## 3. Goals
- G1. Pengguna bisa daftar/login dan datanya tersinkron lintas perangkat.
- G2. Mencatat dan melihat hari ini (tugas + habit) dalam kurang dari 10 detik per aksi.
- G3. Melihat progres: streak, tren mingguan/bulanan, life balance.
- G4. Glass UI konsisten, Light/Dark, nyaman di HP (mobile-first responsif).
- G5. Bisa di-install ke layar utama HP (PWA).

## 4. Non-Goals (v1)
Fitur tim/berbagi data, aplikasi native, integrasi wearable/kalender eksternal, AI coach, pembayaran, notifikasi push (dipertimbangkan v1.1), mode offline penuh dengan sinkron konflik.

## 5. Anti-Goals
- Glass UI yang indah tapi teks sulit dibaca (kontras buruk) atau lambat di HP.
- Data pengguna satu bisa terlihat oleh pengguna lain.
- Dashboard penuh angka yang dipajang tapi tidak berguna untuk keputusan harian.

## 6. Pengguna & Skenario
Individu yang ingin disiplin harian. Skenario utama: buka di HP pagi hari → lihat Today → centang tugas/habit sepanjang hari → malam cek skor hari dan streak → akhir pekan lihat tren dan life balance.

## 7. Fitur v1 (modul)
| Modul | Isi | Acuan |
|---|---|---|
| Auth | Daftar/login email + Google, logout, hapus akun | — |
| Today | Sapaan, tanggal, checklist tugas per Pagi/Siang/Malam, tambah/edit/hapus, progres hari (ring) | Ref 1, Ref 3 |
| Habits | Habit harian/mingguan, grid hari, streak, jenis: centang, counter (+/−, mis. air/halaman), "days without" | Ref 1, 3 |
| Goals | Goals tahunan (Top 10), target + progres, dikelompokkan per area | Ref 3 |
| Life Balance | Area hidup (mis. Health, Mind, Money, Work, Love, Family), skor 0–100 per area, donut/wheel | Ref 1, 3 |
| Insights | Tren 7/30 hari, skor harian, heatmap konsistensi, "Needs attention" (habit hampir putus streak) | Ref 2, Gambar 3 |
| Settings | Profil, tema Light/Dark/Auto, area hidup kustom, ekspor data (JSON) | Gambar 2 |

## 8. Desain Visual (Glass UI)
- Kartu: `backdrop-filter: blur(16–24px)`, fill putih/hitam 8–16% alfa, border 1px putih 20–30% alfa, radius 20–28px, bayangan lembut.
- Latar: gradien mesh/foto dengan blob warna; dua tema (Light pastel, Dark teal/ungu) lewat design token.
- Navigasi: sidebar ikon (desktop), pill melayang bawah (mobile).
- Komponen khas: ring/gauge, donut life balance, sparkline, slider/toggle, slide-to-complete, gelas air.
- Aksesibilitas: kontras teks min. WCAG AA di atas kaca, `prefers-reduced-motion`, fallback tanpa blur bila perangkat lemah.

## 9. Keputusan Teknis (pilihan saya, sudah disetujui sebagai opsi 1)
- Next.js (App Router) + TypeScript + Tailwind; PWA (manifest + service worker).
- Supabase: Auth (email, Google), Postgres, Row Level Security `user_id = auth.uid()` di semua tabel.
- Model data awal: `profiles`, `life_areas`, `tasks`, `habits`, `habit_logs`, `goals`, `goal_progress`, `daily_scores`.
- Hosting: Vercel + Supabase (tier gratis untuk awal).
- Skor hari = persentase tugas+habit selesai, tertimbang (aturan detail ditetapkan saat perencanaan).

## 10. Ukuran Keberhasilan
Pengguna baru menyelesaikan daftar→buat habit pertama <3 menit; halaman Today interaktif <2 dtk di HP kelas menengah; 0 kebocoran data antar pengguna pada uji RLS; Lighthouse PWA/Accessibility ≥90.

## 11. Pendekatan yang Dipertimbangkan
1. **Next.js + Supabase PWA (dipilih):** data relasional cocok untuk statistik/streak, tanpa mengurus server.
2. Vite + Firebase: sync bagus tapi NoSQL menyulitkan query statistik.
3. Backend sendiri: kontrol penuh, tetapi terlalu lama dan berat untuk v1.

## 12. Fase Pengerjaan (usulan)
- F0 Fondasi: proyek, design token Glass, komponen dasar, auth, skema DB + RLS.
- F1 Today + Habits.
- F2 Goals + Life Balance.
- F3 Insights + Settings + ekspor.
- F4 PWA, polesan mobile, aksesibilitas, uji, deploy.

## 13. Risiko & Pertanyaan Terbuka
- Performa `backdrop-filter` di HP lama → sediakan mode "ringan".
- Nama produk dan palet warna final belum ditentukan (sementara "Daily Tracker").
- Bahasa antarmuka: diasumsikan Indonesia dengan opsi Inggris (belum dikonfirmasi).
- Notifikasi pengingat: ditunda ke v1.1.

---
## Revisi 2026-12-16 (permintaan pengguna): local-first + sinkron GitHub
Tanpa login aplikasi, tanpa Google, tanpa Docker/Supabase/backend. Menggantikan §9 dan modul Auth.
- **Hosting:** GitHub Pages (situs statis, repo aplikasi publik, tanpa data pribadi).
- **Data:** disimpan di browser (localStorage) dan disinkronkan ke `data.json` di repo data milik pengguna (disarankan privat) lewat GitHub Contents API langsung dari browser.
- **"Login":** pengguna menempel *fine-grained personal access token* satu kali per perangkat (izin Contents read/write hanya untuk repo data). Token hanya di localStorage perangkat itu, tidak pernah masuk `data.json`.
- **Banyak pengguna:** tiap orang memakai akun/repo GitHub sendiri; data tidak saling terlihat. Tanpa token, aplikasi tetap jalan lokal saja.
- **Konflik antar perangkat:** gabung per item berdasarkan `updatedAt`; penghapusan dicatat sebagai tombstone.
- **Dihapus dari v1:** Auth, Supabase, RLS, hapus akun. **Ditambah:** ekspor/impor JSON, "Hapus semua data", PWA offline, panel Sinkron di Pengaturan.
- **Risiko:** token di localStorage (jangan dipakai di perangkat bersama); batas rate GitHub (5000/jam, cukup); data hilang bila browser dibersihkan dan belum disinkron.
