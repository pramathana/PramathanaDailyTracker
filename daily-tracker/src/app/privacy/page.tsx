import type { Metadata } from "next";
import Link from "next/link";
import { GlassCard } from "@/components/glass/GlassCard";

export const metadata: Metadata = { title: "Kebijakan privasi · Daily Tracker", description: "Data apa yang dipakai Daily Tracker dan di mana disimpan." };

const H = ({ children }: { children: string }) => <h2 className="card-title pt-2">{children}</h2>;

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl p-4 sm:py-10">
      <GlassCard className="space-y-3 p-6 leading-relaxed sm:p-8">
        <h1 className="page-title">Kebijakan privasi</h1>
        <p className="muted text-sm">Berlaku sejak 23 Desember 2026</p>
        <p>Daily Tracker adalah aplikasi web gratis untuk mencatat tugas, kebiasaan, jurnal, dan tujuan. Aplikasi ini tidak punya server sendiri, tidak memasang iklan, dan tidak memakai pelacak.</p>
        <H>Di mana datamu disimpan</H>
        <p>Catatanmu disimpan di browser perangkatmu. Bila kamu menyalakan sinkron, salinannya dikirim langsung dari browser ke akun Google Drive atau GitHub milikmu. Pengelola aplikasi tidak menerima dan tidak bisa melihat catatanmu.</p>
        <H>Data Google yang dipakai</H>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><strong>Satu berkas di Google Drive-mu</strong>, dibuat oleh aplikasi untuk menyimpan catatanmu. Aplikasi membaca dan memperbarui berkas itu saja, dan tidak bisa membuka berkas lain di Drive-mu.</li>
          <li><strong>Alamat email akun Google-mu</strong>, untuk menunjukkan akun mana yang tersambung dan mempermudah masuk kembali.</li>
          <li><strong>Izin masuk sementara dari Google</strong>, yang berlaku sekitar satu jam.</li>
        </ul>
        <p>Email dan izin masuk itu hanya disimpan di browser perangkatmu. Data Google tidak dijual, tidak dibagikan ke siapa pun, dan tidak dipakai untuk iklan atau melatih AI.</p>
        <H>Menghapus data dan mencabut izin</H>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Tombol Putuskan di Pengaturan menghapus email dan izin masuk dari perangkat itu.</li>
          <li>Berkas di Drive bisa kamu hapus kapan saja seperti berkas biasa.</li>
          <li>Izin aplikasi bisa dicabut di <a className="underline" href="https://myaccount.google.com/connections">halaman koneksi akun Google</a>.</li>
        </ul>
        <H>Pertanyaan</H>
        <p>Tulis di <a className="underline" href="https://github.com/pramathana/PramathanaDailyTracker/issues">halaman GitHub aplikasi ini</a>. Halaman itu terbuka untuk umum, jadi jangan menulis data pribadi di sana.</p>
        <p className="pt-2"><Link className="btn-plain" href="/today">Buka Daily Tracker</Link></p>
      </GlassCard>
    </main>
  );
}
