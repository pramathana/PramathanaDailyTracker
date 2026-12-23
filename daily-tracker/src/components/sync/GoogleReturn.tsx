"use client";
import { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/glass/GlassCard";
import { BASE_PATH } from "@/lib/basePath";
import { isGoogle, loadTarget, saveTarget } from "@/lib/sync/config";
import { fetchEmail } from "@/lib/sync/google";
import { goToGoogle, readReturn, refused, takePending } from "@/lib/sync/googleAuth";
import { SyncError } from "@/lib/sync/remote";

const HOME = `${BASE_PATH}/settings/`;

/** Mengembalikan pesan galat, atau null bila halaman sudah berpindah kembali ke aplikasi. */
async function finish(): Promise<string | null> {
  const pending = takePending();
  const got = readReturn(location.hash, pending, Date.now());
  const no = refused(location.hash, pending);
  history.replaceState(null, "", location.pathname); // token tidak boleh tertinggal di alamat dan riwayat
  const cur = loadTarget();
  const prev = isGoogle(cur) ? cur : null;
  const back = () => { location.replace(pending?.returnTo ?? HOME); return null; };
  if (pending?.quiet) {
    // sambungan bisa saja diputus dari tab lain sementara ini berjalan
    if (prev && no) saveTarget({ ...prev, needsLogin: true });
    else if (prev && !("error" in got)) saveTarget({ ...prev, ...got });
    return back();
  }
  if ("error" in got) return got.error;
  let email: string | undefined;
  try {
    email = await fetchEmail(got.token);
  } catch (e) {
    if (e instanceof SyncError && e.code !== "network") return e.message;
  }
  saveTarget({ provider: "google", ...got, email });
  return back();
}

export function GoogleReturn() {
  const started = useRef(false); // balasan Google hanya berlaku sekali, sedangkan efek bisa berjalan dua kali saat pengembangan
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void finish().then(setError);
  }, []);
  // di sini memakai muat ulang penuh, bukan <Link>: aplikasi harus membaca sambungan yang baru disimpan
  const again = () => { history.replaceState(null, "", HOME); goToGoogle(false); };
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md place-items-center p-5">
      <GlassCard className="w-full space-y-4 p-6">
        <h1 className="card-title">{error ? "Belum tersambung ke Google" : "Menyambungkan ke Google…"}</h1>
        {error && <>
          <p role="alert">{error}</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={again}>Coba lagi</button>
            <button className="btn-plain !min-h-[46px]" onClick={() => location.replace(HOME)}>Kembali ke Pengaturan</button>
          </div>
        </>}
      </GlassCard>
    </main>
  );
}
