# Revisi Local-First + GitHub Sync (menggantikan Task 4–5, 11 dan lapisan data Task 6–10)

**Spec:** `docs/superpowers/specs/2026-12-16-daily-tracker-prd.md` (bagian Revisi)

Tasks (TDD, tiap task diakhiri commit):
1. **Model + reducer murni** `src/lib/data/model.ts`: `AppData`, `emptyData(tz)`, mutator murni (task/habit/log/goal/area/profile) dengan `updatedAt`, tombstone, batas 10 tujuan, counter ≥ 0, hapus area → `areaId=null`.
2. **Merge** `src/lib/data/merge.ts`: `mergeData(local, remote): AppData` per item `updatedAt`, tombstone menang bila lebih baru; idempoten.
3. **Klien GitHub** `src/lib/sync/github.ts`: `readData(cfg)`, `writeData(cfg, data, sha)`, `syncOnce(cfg, local)` (baca→gabung→tulis, ulang saat 409/422), `parseRepo`; fetch dapat disuntik untuk tes.
4. **Store React** `src/lib/data/store.tsx`: Provider + `useStore()`; persist localStorage; sinkron saat mulai/ubah(debounce)/fokus; status `idle|syncing|ok|error`.
5. **Selector** `src/lib/data/selectors.ts`: today, habits, goals, balance, insights (memakai `src/domain`).
6. **Halaman**: pindahkan Today/Habits/Goals/Balance/Insights/Settings ke store; hapus auth, proxy, server actions, `src/lib/supabase`, `supabase/`, `tests/rls*`, `/api/export`.
7. **Settings**: panel sinkron (token, repo, tes koneksi, sinkron sekarang), ekspor/impor JSON, hapus semua data.
8. **PWA offline**, e2e baru (tanpa login), semua tes hijau, build statis (`output: 'export'`) untuk GitHub Pages + workflow GitHub Actions.
