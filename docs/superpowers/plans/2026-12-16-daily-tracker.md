# Daily Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web tracker harian multi-pengguna (Today, Habits, Goals, Life Balance, Insights) bertema Glass UI, bisa di-install di HP sebagai PWA.

**Architecture:** Next.js App Router; logika murni (skor, streak, life balance) di `src/domain` yang diuji unit; data di Supabase Postgres dengan RLS `user_id = auth.uid()`; UI memakai design token Glass (CSS variables) untuk tema Light/Dark.

**Tech Stack:** Next.js (App Router) + TypeScript, Tailwind, Supabase (Auth, Postgres, `@supabase/ssr`), Vitest + Testing Library, Playwright, Serwist/manifest untuk PWA, Vercel.

**Spec:** `docs/superpowers/specs/2026-12-16-daily-tracker-prd.md`

## Global Constraints

- Proyek di `D:\DAILY TRACKER\daily-tracker`; tanpa kode produk di luar folder itu.
- Semua tabel punya kolom `user_id uuid references auth.users` dan RLS `user_id = auth.uid()` (select/insert/update/delete).
- Auth: email + Google. Tema: Light / Dark / Auto.
- Kartu glass: `backdrop-filter: blur(16–24px)`, fill alfa 8–16%, border 1px alfa 20–30%, radius 20–28px.
- Kontras teks minimal WCAG AA; hormati `prefers-reduced-motion`; ada mode "ringan" tanpa blur.
- Bahasa UI: Indonesia (string di `src/i18n/id.ts`), Inggris opsional.
- Skor hari = persentase item (tugas + habit terjadwal) selesai, tertimbang `weight` (default 1).
- Area hidup default: Health, Mind, Money, Work, Love, Family (dapat diubah).
- Tanpa notifikasi push, tanpa fitur berbagi data (v1).

## Review Focus

1. Hari tanpa item terjadwal: skor 0% bukan NaN/100%, ring tampil kosong.
2. Zona waktu: "hari ini" mengikuti zona waktu pengguna, bukan UTC (centang 23:30 lokal tidak masuk besok).
3. Pengguna A mencoba membaca/ubah baris pengguna B (via API langsung) → ditolak/kosong.
4. Streak terputus tepat satu hari terlewat, dan tidak putus pada habit mingguan yang belum jatuh tempo.
5. Counter habit tidak boleh negatif; hapus habit menghapus log-nya, bukan membuat error di Insights.

---

### Task 1: Scaffold, tooling, repo

**Files:**
- Create: `daily-tracker/` (Next.js TS + Tailwind), `vitest.config.ts`, `.env.example`, `README.md`
- Test: `src/smoke.test.ts`

**Interfaces:**
- Produces: skrip `npm test` (Vitest), `npm run dev`, alias import `@/*` → `src/*`.

- [ ] **Step 1:** `git init` di `D:\DAILY TRACKER`, tambahkan `.gitignore` (node_modules, .env*, .next); scaffold dengan `create-next-app` (TS, Tailwind, App Router, `src/`, alias `@/*`) ke `daily-tracker/`.
- [ ] **Step 2:** Pasang `vitest`, `@testing-library/react`, `jsdom`; konfigurasi environment jsdom; tulis `smoke.test.ts` (`expect(1+1).toBe(2)`).
- [ ] **Step 3:** Jalankan `npm test` → PASS; `npm run build` → sukses.
- [ ] **Step 4:** Commit `chore: scaffold next.js, vitest`.

### Task 2: Design system Glass

**Files:**
- Create: `src/styles/tokens.css`, `src/components/glass/{GlassCard,Ring,Pill,ThemeToggle}.tsx`, `src/lib/theme.ts`
- Test: `src/components/glass/glass.test.tsx`

**Interfaces:**
- Produces: `GlassCard({children, className?, as?})`; `Ring({value: number /*0-100*/, size?: number, label?: string})`; `getTheme(): 'light'|'dark'|'auto'`, `setTheme(t)` (simpan di localStorage + atribut `data-theme` pada `<html>`); `data-perf="lite"` menonaktifkan blur.

- [ ] **Step 1:** Tes: `Ring` dengan `value={-5}` dan `value={140}` merender aria-valuenow 0 dan 100; `setTheme('dark')` menaruh `data-theme="dark"`; `GlassCard` memuat class `glass`.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi token (variabel warna light pastel & dark teal/ungu, blur, radius), komponen, latar mesh-gradient; `.glass` + `[data-perf=lite] .glass { backdrop-filter:none; background: var(--solid) }`; `@media (prefers-reduced-motion)` mematikan animasi.
- [ ] **Step 4:** Jalankan → PASS; periksa manual di browser kedua tema.
- [ ] **Step 5:** Commit `feat: glass design system`.

### Task 3: Logika domain murni

**Files:**
- Create: `src/domain/{score,streak,lifeBalance,dates}.ts`
- Test: `src/domain/domain.test.ts`

**Interfaces:**
- Produces:
  - `localDateKey(d: Date, tz: string): string` → `'YYYY-MM-DD'`
  - `dayScore(items: {done: boolean; weight: number}[]): number` (0–100, bulat; kosong → 0)
  - `currentStreak(doneDates: string[], today: string, cadence: {type:'daily'} | {type:'weekly'; perWeek: number}): number`
  - `daysWithout(startDate: string, today: string): number`
  - `areaScores(goals: {areaId: string; progress: number}[], habits: {areaId: string; rate7d: number}[]): Record<string, number>` (rata-rata 0–100 per area; area tanpa data → 0)

- [ ] **Step 1:** Tes: `dayScore([])===0`; `dayScore([{done:true,weight:3},{done:false,weight:1}])===75`; `localDateKey(new Date('2026-01-01T17:30:00Z'),'Asia/Jakarta')==='2026-01-02'`; streak harian 3 hari berturut hingga kemarin = 3 (hari ini belum centang tidak memutus), terlewat 1 hari = 0; streak mingguan `perWeek:3` dengan 3 centang pekan ini → pekan ini terhitung; `daysWithout('2026-12-10','2026-12-16')===6`; `areaScores` area kosong = 0.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi fungsi di atas (pakai `Intl.DateTimeFormat` untuk zona waktu).
- [ ] **Step 4:** Jalankan → PASS.
- [ ] **Step 5:** Commit `feat: domain logic with tests`.

### Task 4: Skema database + RLS

**Files:**
- Create: `supabase/migrations/0001_init.sql`, `supabase/seed.sql`, `tests/rls.test.ts`
- Modify: `.env.example` (URL, anon key)

**Interfaces:**
- Produces: tabel `profiles(id, display_name, tz, theme, perf_mode)`, `life_areas(id,user_id,name,color,position)`, `tasks(id,user_id,title,slot('morning'|'afternoon'|'evening'),date,done,weight,area_id)`, `habits(id,user_id,name,kind('check'|'counter'|'without'),target,cadence,per_week,area_id,start_date,archived)`, `habit_logs(id,user_id,habit_id,date,value)` unik `(habit_id,date)`, `goals(id,user_id,title,area_id,year,target,progress,rank)`, `daily_scores(user_id,date,score)`. Trigger membuat `profiles` + area default saat user baru.

- [ ] **Step 1:** Tes `rls.test.ts` (Supabase lokal, dua user): A insert habit; B `select` habit A → 0 baris; B `update`/`delete` baris A → 0 terdampak; B insert dengan `user_id` = A → ditolak; user baru otomatis punya 6 area default.
- [ ] **Step 2:** `supabase start`, jalankan tes → FAIL.
- [ ] **Step 3:** Tulis migrasi: tabel, `check (value >= 0)` pada `habit_logs`, `on delete cascade` habit→logs, RLS + policy per tabel, trigger user baru.
- [ ] **Step 4:** `supabase db reset`, jalankan tes → PASS.
- [ ] **Step 5:** Commit `feat: schema with RLS`.

### Task 5: Auth + app shell

**Files:**
- Create: `src/lib/supabase/{client,server}.ts`, `src/middleware.ts`, `src/app/(auth)/{login,signup}/page.tsx`, `src/app/(app)/layout.tsx`, `src/components/nav/{Sidebar,BottomPill}.tsx`
- Test: `e2e/auth.spec.ts` (Playwright)

**Interfaces:**
- Produces: `createClient()` (browser & server variants), `requireUser(): Promise<User>` (redirect ke `/login`); layout `(app)` dengan Sidebar ≥1024px dan BottomPill di bawah itu; rute `/today /habits /goals /balance /insights /settings`.

- [ ] **Step 1:** Tes e2e: tanpa login `/today` → redirect `/login`; daftar email lalu masuk → sapaan "Selamat pagi/siang/malam, <nama>"; logout kembali ke `/login`; di viewport 390px muncul BottomPill, di 1280px muncul Sidebar.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi middleware penyegar sesi (`@supabase/ssr`), halaman login/daftar bergaya glass dengan tombol Google, layout shell.
- [ ] **Step 4:** Jalankan → PASS.
- [ ] **Step 5:** Commit `feat: auth and app shell`.

### Task 6: Today (tugas harian)

**Files:**
- Create: `src/app/(app)/today/{page.tsx,actions.ts}`, `src/components/today/{TaskList,AddTask,DayRing}.tsx`
- Test: `src/components/today/today.test.tsx`, `e2e/today.spec.ts`

**Interfaces:**
- Consumes: `dayScore`, `localDateKey`, `Ring`, `GlassCard`.
- Produces: server actions `addTask(input:{title:string; slot:Slot; weight?:number})`, `toggleTask(id:string, done:boolean)`, `deleteTask(id:string)`, `loadToday(): Promise<{tasks:Task[]; score:number}>`.

- [ ] **Step 1:** Tes: render 3 tugas (1 selesai) → ring menampilkan 33; hari kosong → ring 0 dan teks ajakan menambah tugas; e2e: tambah tugas "Olahraga" slot Pagi, centang, muncul di grup Pagi dan skor naik; tugas pukul 23:30 zona Asia/Jakarta tercatat pada tanggal lokal.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi halaman dengan grup Pagi/Siang/Malam, aksi server, optimistic update pada centang.
- [ ] **Step 4:** Jalankan → PASS.
- [ ] **Step 5:** Commit `feat: today view`.

### Task 7: Habits

**Files:**
- Create: `src/app/(app)/habits/{page.tsx,actions.ts}`, `src/components/habits/{HabitRow,CounterHabit,WithoutHabit,WeekGrid,SlideToComplete}.tsx`
- Test: `src/components/habits/habits.test.tsx`

**Interfaces:**
- Consumes: `currentStreak`, `daysWithout`.
- Produces: `createHabit(input:{name; kind; target?; cadence; perWeek?; areaId})`, `logHabit(habitId:string, date:string, value:number)`, `archiveHabit(id)`, `deleteHabit(id)`.

- [ ] **Step 1:** Tes: counter dengan nilai 0 dan klik "−" tetap 0; counter mencapai target menampilkan selesai; habit "without" menampilkan hari sejak `start_date`; `WeekGrid` menandai hari tercentang; streak ditampilkan sesuai `currentStreak`; hapus habit tidak membuat Insights error (lihat Task 10).
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi tiga jenis habit; `SlideToComplete` dengan fallback tombol (aksesibel via keyboard).
- [ ] **Step 4:** Jalankan → PASS.
- [ ] **Step 5:** Commit `feat: habits`.

### Task 8: Goals

**Files:**
- Create: `src/app/(app)/goals/{page.tsx,actions.ts}`, `src/components/goals/{GoalCard,GoalForm}.tsx`
- Test: `src/components/goals/goals.test.tsx`

**Interfaces:**
- Produces: `createGoal({title; areaId; year; target})`, `updateGoalProgress(id, progress:number)` (dijepit 0–`target`), `reorderGoals(ids:string[])`; daftar "Top 10" per tahun.

- [ ] **Step 1:** Tes: progres melebihi target dijepit ke target; goal ke-11 pada tahun yang sama menampilkan peringatan batas 10 (bukan error); urutan tersimpan setelah reorder.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi halaman, form, dan aksi.
- [ ] **Step 4:** Jalankan → PASS.
- [ ] **Step 5:** Commit `feat: goals`.

### Task 9: Life Balance

**Files:**
- Create: `src/app/(app)/balance/page.tsx`, `src/components/balance/{LifeWheel,AreaEditor}.tsx`
- Test: `src/components/balance/balance.test.tsx`

**Interfaces:**
- Consumes: `areaScores`.
- Produces: `LifeWheel({scores: Record<string, number>, areas: Area[]})` (donut/roda glass), editor nama/warna/urutan area.

- [ ] **Step 1:** Tes: area tanpa data tampil 0% dan tidak membuat roda kosong total; menghapus area memindahkan item ke "Tanpa area"; 6 area default tampil.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi roda SVG dengan `areaScores` dan editor area.
- [ ] **Step 4:** Jalankan → PASS.
- [ ] **Step 5:** Commit `feat: life balance`.

### Task 10: Insights

**Files:**
- Create: `src/app/(app)/insights/page.tsx`, `src/components/insights/{TrendChart,Heatmap,NeedsAttention}.tsx`, `src/domain/insights.ts`
- Test: `src/domain/insights.test.ts`

**Interfaces:**
- Produces: `trend(scores:{date:string;score:number}[], days:7|30): {date:string;score:number}[]` (hari tanpa data diisi 0); `atRiskHabits(habits, today): HabitId[]` (streak ≥3 dan belum dicentang hari ini); `heatmapCells(scores, weeks:number)`.

- [ ] **Step 1:** Tes: `trend` 7 hari dengan 2 data mengembalikan 7 titik; `atRiskHabits` hanya memuat habit streak ≥3 yang belum dicentang; log milik habit terhapus diabaikan.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi fungsi dan komponen grafik SVG (sparkline, heatmap) serta panel "Perlu perhatian".
- [ ] **Step 4:** Jalankan → PASS.
- [ ] **Step 5:** Commit `feat: insights`.

### Task 11: Settings, ekspor, hapus akun

**Files:**
- Create: `src/app/(app)/settings/{page.tsx,actions.ts}`, `src/app/api/export/route.ts`
- Test: `e2e/settings.spec.ts`

**Interfaces:**
- Produces: `updateProfile({displayName; tz; theme; perfMode})`; `GET /api/export` → JSON semua data pengguna yang login (401 bila tidak login); `deleteAccount()` menghapus user beserta seluruh datanya (cascade).

- [ ] **Step 1:** Tes e2e: ubah tema Dark bertahan setelah reload; `/api/export` tanpa login → 401, dengan login hanya memuat data sendiri; hapus akun → data hilang dan login ulang gagal.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Implementasi; hapus akun lewat fungsi server dengan service-role key yang tidak pernah dikirim ke klien.
- [ ] **Step 4:** Jalankan → PASS.
- [ ] **Step 5:** Commit `feat: settings, export, delete account`.

### Task 12: PWA, aksesibilitas, performa, deploy

**Files:**
- Create: `public/manifest.webmanifest`, `public/icons/*`, `src/sw.ts`, `e2e/a11y.spec.ts`
- Modify: `next.config.ts`, `README.md`

**Interfaces:**
- Produces: PWA yang bisa di-install; deteksi perangkat lemah (`navigator.hardwareConcurrency <= 4` atau pilihan pengguna) → `data-perf="lite"`.

- [ ] **Step 1:** Tes e2e dengan `@axe-core/playwright`: halaman Today, Habits, Insights tanpa pelanggaran kontras/label tingkat serious+ pada tema Light dan Dark; manifest memuat `name`, `display:"standalone"`, ikon 192/512.
- [ ] **Step 2:** Jalankan → FAIL.
- [ ] **Step 3:** Tambah manifest, ikon, service worker (cache aset statis), perbaiki temuan axe; jalankan Lighthouse (target PWA & Accessibility ≥90, Today interaktif <2 dtk pada throttling HP menengah).
- [ ] **Step 4:** Jalankan seluruh suite (`npm test`, `npx playwright test`) → PASS.
- [ ] **Step 5:** Deploy ke Vercel + proyek Supabase produksi (env vars diisi pengguna), uji login dari HP; commit `feat: pwa, a11y, deploy`.

---

## Self-Review

- **Cakupan spec:** Auth (T5), Today (T6), Habits (T7), Goals (T8), Life Balance (T9), Insights (T10), Settings+ekspor+hapus akun (T11), PWA/a11y/mode ringan/deploy (T12), Glass UI (T2), RLS (T4), skor (T3). Tidak ada celah.
- **Konsistensi tipe:** `dayScore`, `currentStreak`, `daysWithout`, `areaScores`, `localDateKey` didefinisikan di T3 dan dipakai dengan nama sama di T6–T10.
- **Review Focus:** zona waktu (T3, T6), skor hari kosong (T3, T6), isolasi RLS (T4, T11), streak (T3, T7), counter negatif & hapus habit (T4, T7, T10).
- **Fase PRD:** F0 = T1–T5, F1 = T6–T7, F2 = T8–T9, F3 = T10–T11, F4 = T12.
- **Prasyarat pengguna:** Docker untuk Supabase lokal, proyek Supabase (URL & anon key), akun Vercel, OAuth client Google.
