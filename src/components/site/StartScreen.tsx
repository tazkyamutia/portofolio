"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

export const START_KEY = "porto-started";
// Layar rose hanya untuk HP (layar sempit + layar sentuh). Di web, monitor di meja yang menunggu tombol Mulai.
export const START_QUERY = "(max-width: 767px) and (pointer: coarse)";

type Phase = "boot" | "idle" | "zoom" | "fade";

/*
  Layar mulai ala game retro, khusus HP: layar rose penuh dengan "PORTOFOLIO",
  nama, dan bar memuat. Setelah "Mulai" ditekan (atau layar digeser ke atas),
  layar mengecil tepat ke layar monitor di meja, lalu memudar sehingga
  pengunjung "masuk" ke monitor. Hanya muncul sekali per sesi peramban.
*/
export default function StartScreen({
  title,
  name,
  badges,
  loading,
  start,
  hint,
  reduce,
  target,
  onReveal,
  onGone,
}: {
  title: string;
  name: string;
  badges: string;
  loading: string;
  start: string;
  hint: string;
  reduce: boolean;
  target: RefObject<HTMLElement | null>;
  onReveal: () => void;
  onGone: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("boot");
  const [clip, setClip] = useState<string | undefined>(undefined);
  const touchY = useRef<number | null>(null);


  // Bar memuat terisi dulu, baru tombol Mulai muncul
  useEffect(() => {
    if (phase !== "boot") return;
    const id = setTimeout(() => setPhase("idle"), reduce ? 0 : 1500);
    return () => clearTimeout(id);
  }, [phase, reduce]);

  // Halaman di belakang dikunci selama layar mulai tampil, dan selalu di posisi paling atas
  // (browser bisa mengembalikan posisi scroll lama saat dimuat ulang), supaya layar menyusut tepat ke monitor
  useEffect(() => {
    window.scrollTo(0, 0);
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  const go = () => {
    if (phase === "zoom" || phase === "fade") return;
    try {
      sessionStorage.setItem(START_KEY, "1");
    } catch {}
    // Mode kurangi animasi: tanpa menyusut, cukup memudar singkat
    if (reduce) {
      onReveal();
      setPhase("fade");
      setTimeout(onGone, 320);
      return;
    }
    const el = target.current;
    if (el) {
      const r = el.getBoundingClientRect();
      // Abaikan sisa geser animasi masuk monitor, supaya target selalu posisi akhirnya
      const pos = el.closest<HTMLElement>(".dk-pos-monitor");
      const dy = pos ? new DOMMatrix(getComputedStyle(pos).transform).m42 : 0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setClip(`inset(${r.top - dy}px ${vw - r.right}px ${vh - r.bottom + dy}px ${r.left}px round 10px)`);
    }
    setPhase("zoom");
    setTimeout(() => {
      onReveal();
      setPhase("fade");
    }, 760);
    setTimeout(onGone, 1100);
  };

  const segs = 12;

  return (
    <div
      className={`st-screen is-${phase}`}
      style={clip ? { clipPath: clip } : undefined}
      onTouchStart={(e) => {
        touchY.current = e.touches[0]?.clientY ?? null;
      }}
      onTouchEnd={(e) => {
        const y0 = touchY.current;
        const y1 = e.changedTouches[0]?.clientY;
        if (y0 != null && y1 != null && y0 - y1 > 50) go();
        touchY.current = null;
      }}
      onWheel={(e) => {
        if (e.deltaY > 20) go();
      }}
    >
      {/* Pengunjung yang sudah menekan Mulai di sesi ini, atau datang lewat tautan ke bagian tertentu (#kontak dll.), langsung ke isi */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem("${START_KEY}")||location.hash){var s=document.createElement("style");s.textContent=".st-screen{display:none!important}";document.head.appendChild(s)}}catch(e){}`,
        }}
      />
      <span aria-hidden className="st-scan" />
      <div className="st-body">
        <div aria-hidden className="st-badges">
          {Array.from(badges).map((ch, i) => (
            <span key={i} className={`st-badge st-badge-${i % 4}`}>
              {ch}
            </span>
          ))}
        </div>
        <p aria-hidden className="st-title">
          {title}
        </p>
        <p className="st-name">{name}</p>

        <div className="st-swap">
          <div aria-hidden className={`st-loader ${phase === "boot" ? "" : "is-done"}`}>
            <div className="st-bar">
              {Array.from({ length: segs }, (_, i) => (
                <span key={i} style={{ animationDelay: reduce ? "0s" : `${0.1 + i * 0.1}s` }} />
              ))}
            </div>
            <p className="st-loading">{loading}</p>
          </div>
          <button
            type="button"
            onClick={go}
            className={`st-start ${phase === "boot" ? "" : "is-on"}`}
            tabIndex={phase === "boot" ? -1 : undefined}
          >
            <span aria-hidden className="st-tri" />
            {start}
          </button>
        </div>
      </div>
      <p aria-hidden className="st-hint">
        {hint}
      </p>
    </div>
  );
}
