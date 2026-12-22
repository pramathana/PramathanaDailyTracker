/**
 * Gerak memakai Web Animations bawaan browser: elemen aslinya tetap bisa ditekan selama animasi berjalan,
 * dan tidak ada sisa gaya setelah selesai. Mengikuti setelan "kurangi gerakan" di perangkat.
 */
export const EASE = "cubic-bezier(0.22, 0.9, 0.3, 1)";
const SPRING = "cubic-bezier(0.34, 1.45, 0.5, 1)";

export function canMove(): boolean {
  return typeof window !== "undefined" && typeof Element.prototype.animate === "function" && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
/** Perangkat lemah: gerak lebih pendek, tanpa efek pegas. */
const lite = () => document.documentElement.dataset.perf === "lite";

const CARD = ".glass, .ink, .sheet";
/** Kartu terluar di dalam `root`, plus judul atau baris yang tidak berisi kartu. Diurutkan menurut posisi di layar. */
export function cardsIn(root: Element): HTMLElement[] {
  const out: HTMLElement[] = [];
  const walk = (el: Element) => {
    for (const c of el.children) {
      if (!(c instanceof HTMLElement) || (c.offsetWidth === 0 && getComputedStyle(c).display !== "contents")) continue;
      if (!c.matches(CARD) && c.querySelector(CARD)) walk(c);
      else out.push(c);
    }
  };
  walk(root);
  return out.map((el) => ({ el, b: el.getBoundingClientRect() })).sort((a, b) => a.b.top - b.b.top || a.b.left - b.b.left).map((x) => x.el);
}

/** dir 1 = datang dari kanan, -1 = dari kiri, 0 = naik dari bawah. */
export function enter(el: HTMLElement, dir: -1 | 0 | 1, order = 0) {
  if (!canMove()) return;
  const far = lite() ? 14 : 34;
  const from = dir === 0 ? `translateY(${far * 0.7}px) scale(0.985)` : `translateX(${dir * far}px)`;
  el.animate([{ opacity: 0, transform: from }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: "none" }], { duration: lite() ? 240 : 480, delay: Math.min(order, 9) * (lite() ? 12 : 30), easing: EASE, fill: "backwards" });
}

function finish(a: Animation, then: () => void) {
  let done = false;
  const once = () => { if (!done) { done = true; then(); } };
  a.onfinish = once;
  a.oncancel = once;
}

/** Panel kecil (menu, pesan) mengecil lalu hilang. Tanpa animasi, `then` langsung dipanggil. */
export function leave(el: Element | null | undefined, then: () => void) {
  if (!el || !canMove()) return then();
  finish(el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.94)" }], { duration: 130, easing: "ease-in", fill: "forwards" }), then);
}

/** Baris bergeser keluar lalu menutup ruangnya, baru datanya dihapus atau dipindah. */
export function leaveRow(el: HTMLElement | null | undefined, then: () => void) {
  if (!el || !canMove()) return then();
  const h = `${el.offsetHeight}px`;
  el.style.overflow = "clip";
  finish(el.animate([
    { height: h, opacity: 1, transform: "none" },
    { height: h, opacity: 0, transform: "translateX(28px)", offset: 0.55 },
    { height: "0px", minHeight: "0px", paddingBlock: "0px", opacity: 0, transform: "translateX(28px)" },
  ], { duration: 320, easing: EASE, fill: "forwards" }), then);
}

export function unfold(el: HTMLElement, open: boolean, then: () => void = () => {}) {
  if (!canMove()) return then();
  const shut = { height: "0px", opacity: 0, overflow: "clip" }, full = { height: `${el.offsetHeight}px`, opacity: 1, overflow: "clip" };
  finish(el.animate(open ? [shut, full] : [full, shut], { duration: open ? 320 : 220, easing: EASE, fill: open ? "none" : "forwards" }), then);
}

export function pop(el: Element) {
  if (canMove() && !lite()) el.animate([{ transform: "scale(0.7)" }, { transform: "none" }], { duration: 380, easing: SPRING });
}

/** Ganti tema seperti tinta yang menyebar dari tombolnya. Browser tanpa View Transitions langsung berganti. */
export function spreadFrom(el: Element, change: () => void) {
  if (!canMove() || lite() || !document.startViewTransition) return change();
  const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(change).ready.then(() => {
    document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 560, easing: EASE, pseudoElement: "::view-transition-new(root)" });
  }).catch(() => {}); // transisi dilewati browser (misalnya tab tersembunyi): temanya tetap berganti
}
