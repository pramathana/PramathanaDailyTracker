# Dashboard Biru Laut Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Halaman pembuka `/dashboard` bergaya Glass UI biru laut yang merangkum hari ini dan bisa langsung mencatat.

**Architecture:** Fungsi murni di `src/domain` dan `src/lib/data` diuji dulu; `selectDashboard` merangkai semuanya; komponen di `src/components/dashboard` hanya menampilkan props. Tema diganti lewat token CSS sehingga halaman lama ikut berubah.

**Tech Stack:** Next.js 16 static export, React 19, Tailwind 4, Vitest, Playwright. Tanpa dependensi baru.

**Spec:** `docs/superpowers/specs/2026-12-22-dashboard-biru-laut-prd.md`

## Global Constraints
- `version` data tetap 1; file tanpa `checkins` harus terbaca.
- `/today` tetap punya tepat satu `progressbar`; semua e2e lama lulus tanpa diubah.
- UI bahasa Indonesia; kontras teks minimal 4.5:1; blur tidak bertumpuk; mode Ringan punya padanan.
- Tidak menyalin props ke state lewat effect di komponen baru.
- Eksekusi: langsung di sesi ini. Commit dan push menunggu persetujuan pengguna (push ke `main` memublikasikan situs).

## Review Focus
- File data lama tanpa `checkins`: terbuka utuh (Task 1).
- HP dan laptop baru disinkronkan: tetap 6 area, tautan kebiasaan tidak putus (Task 1).
- Hari tanpa data atau belum tiba: bukan 0% (Task 2).
- Semua selesai atau kosong total: kalimat dan geseran tidak menampilkan langkah palsu (Task 2, 4).
- Nama atau tugas sangat panjang di 360 px: tidak meluber (Task 5).

### Task 1: Data check-in dan perbaikan area ganda
**Files:** Modify `src/lib/data/{model,merge,store}.ts(x)`; Test `model.test.ts`, `merge.test.ts`
**Produces:** `Checkin = { id; date; energy: number|null; mood: number|null; note: string; updatedAt }`; `setCheckin(d, date, patch: Partial<Pick<Checkin,"energy"|"mood"|"note">>, c): AppData`; `actions.setCheckin(patch)`
- [x] Tes gagal: patch parsial digabung pada id `checkin|<tanggal>`; energi dijepit 0-100, mood 1-5, catatan 280 karakter; tanggal tak valid diabaikan
- [x] Tes gagal: `parseAppData` menerima file tanpa `checkins` menjadi `[]`; `wipe` lalu isi lagi tetap hidup setelah `mergeData`
- [x] Tes gagal: dua `emptyData` baru digabung tetap 6 area; `areaId` kebiasaan dari kedua sisi menunjuk area yang ada; komutatif dan idempoten
- [x] Implementasi, lalu `npx vitest run src/lib/data` lulus

### Task 2: Perhitungan dashboard
**Files:** Create `src/domain/dashboard.ts`, `src/domain/starters.ts`; Modify `src/lib/data/selectors.ts`, `src/lib/greeting.ts`; Test `src/domain/dashboard.test.ts`, `selectors.test.ts`
**Produces:** `slotOf(hour): Slot`; `dayMessage(done, total, hour): string`; `nextUp(tasks, habits, slot): {type:"task"|"habit"; id; title} | null`; `weekPoints(week, today, valueOf): Point[]` dengan `Point = { date; value: number|null; state: "past"|"today"|"future" }`; `HABIT_STARTERS`, `availableStarters(names)`; `selectDashboard(d, today)`
- [x] Tes gagal: skor sama dengan `dayScore` pada `/today`; hari tanpa item `null`; hari depan `future` + `null`; mingguan tidak masuk skor
- [x] Tes gagal: `nextUp` memilih tugas waktu sekarang, lalu yang terlewat, lalu kebiasaan centang, selain itu `null`
- [x] Tes gagal: sel heatmap sebelum ada aktivitas bernilai `null`
- [x] Implementasi, lalu tes lulus

### Task 3: Tema biru laut dan navigasi
**Files:** Modify `src/styles/tokens.css`, `globals.css`, `layout.tsx`, `(app)/layout.tsx`, `nav/*`, `manifest.ts`, `sw.js`, `app/page.tsx`; Create `src/components/glass/{Icon,SeaBackdrop}.tsx`
- [x] Token dua tema; ikon SVG; sidebar berlabel di layar lebar; 7 menu muat di 360 px
- [x] `/`, `start_url`, dan precache menuju `/dashboard/`; versi cache dinaikkan

### Task 4: Komponen dashboard
**Files:** Create `src/components/dashboard/*.tsx`, `(app)/dashboard/page.tsx`; Test `dashboard.test.tsx`
- [x] Tes: menggeser sampai ujung memanggil `onComplete`, setengah jalan tidak; −/+ memanggil log dan tidak pernah negatif; tanpa kebiasaan menampilkan kebiasaan siap pakai; bar tanpa data berlabel "belum ada data"
- [x] Implementasi sampai tes lulus

### Task 5: Verifikasi
**Files:** Create `e2e/dashboard.spec.ts`; Modify `e2e/a11y.spec.ts`, `README.md`
- [x] Vitest, tsc, eslint (tidak menambah 5 galat lama), seluruh e2e, build dengan base path
- [x] Tangkapan layar desktop dan HP, terang dan gelap, kosong dan terisi, mode Ringan
