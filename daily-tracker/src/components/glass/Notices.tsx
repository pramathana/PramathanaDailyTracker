"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SETTINGS, isCurrent } from "@/components/nav/items";
import { leave } from "@/lib/motion";
import { useStore, type Undo } from "@/lib/data/store";

const SHOW_MS = 8000;

/** Pesan melayang: tawaran mengurungkan penghapusan, sinkron yang butuh tindakan, dan penyimpanan browser yang penuh. */
export function Notices() {
  const { undo, saveFailed, sync } = useStore();
  const [later, setLater] = useState(false);
  const inSettings = isCurrent(usePathname() ?? "", SETTINGS.href); // tombol yang sama sudah ada di sana
  return (
    <div className="notices" role="status">
      {saveFailed && (
        <p className="toast">
          <span className="flex-1">Penyimpanan browser penuh, perubahan terakhir belum tersimpan.</span>
          <Link href="/settings" className="toast-action">Ekspor data</Link>
        </p>
      )}
      {sync.status.blocked && !later && !inSettings && (
        <p className="toast">
          <span className="flex-1">{sync.status.needsLogin ? "Masuk lagi ke Google supaya data terkirim." : "Data terakhir belum terkirim."}</span>
          {sync.status.needsLogin
            ? <button className="toast-action !px-2" onClick={sync.signInGoogle}>Masuk</button>
            : <Link href="/settings" className="toast-action !px-2">Periksa</Link>}
          <button className="toast-action !px-2 !font-normal" onClick={() => setLater(true)}>Nanti</button>
        </p>
      )}
      {undo && <UndoToast key={undo.id} undo={undo} />}
    </div>
  );
}

function UndoToast({ undo }: { undo: Undo }) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const box = useRef<HTMLParagraphElement>(null);
  const { dismiss: drop } = undo;
  const dismiss = useCallback(() => leave(box.current, drop), [drop]);
  const start = () => { clearTimeout(timer.current); timer.current = setTimeout(dismiss, SHOW_MS); };
  const pause = () => clearTimeout(timer.current);
  useEffect(() => {
    timer.current = setTimeout(dismiss, SHOW_MS);
    return () => clearTimeout(timer.current);
  }, [dismiss]);
  return (
    <p ref={box} className="toast" onPointerEnter={pause} onPointerLeave={start} onFocus={pause} onBlur={start}>
      <span className="line-clamp-2 flex-1 wrap-anywhere">{undo.label}</span>
      <button className="toast-action" onClick={undo.run}>Urungkan</button>
    </p>
  );
}
