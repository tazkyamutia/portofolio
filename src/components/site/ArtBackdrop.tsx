"use client";
import { useEffect, useRef } from "react";

/*
  Latar artistik: garis kontur organik (seperti peta topografi / riak air)
  yang berputar sangat pelan, dua-tiga cahaya "aurora" rose yang melayang,
  dan sorot lembut yang mengikuti kursor. Semua dekoratif dan tidak menghalangi klik.
*/

// Kontur dibuat sekali secara deterministik, jadi hasil server dan browser sama persis
function contour(k: number, cx: number, cy: number) {
  const base = 70 + k * 38;
  const pts: string[] = [];
  const n = 140;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r =
      base *
      (1 + 0.07 * Math.sin(3 * t + k * 0.55) + 0.045 * Math.sin(5 * t - k * 0.9) + 0.025 * Math.cos(7 * t + k * 1.3));
    pts.push(`${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}
const RINGS = Array.from({ length: 11 }, (_, k) => contour(k, 500, 500));

export function Contours({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 1000" className={`contours ${className}`} aria-hidden>
      <g fill="none" strokeWidth="1.1">
        {RINGS.map((d, k) => (
          <path key={k} d={d} stroke={k === 4 ? "var(--accent)" : "var(--ink)"} strokeOpacity={k === 4 ? 0.35 : 0.07 + (k % 3) * 0.015} />
        ))}
      </g>
    </svg>
  );
}

export default function ArtBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  // Sorot mengikuti kursor (hanya perangkat bermouse), lewat variabel CSS tanpa render ulang
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const host = el.parentElement;
    if (!host) return;
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      el.style.setProperty("--spot", "1");
    };
    const leave = () => el.style.setProperty("--spot", "0");
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="art-backdrop pointer-events-none absolute inset-0 overflow-hidden">
      {/* Cahaya aurora yang melayang pelan */}
      <span className="aurora aurora-a" />
      <span className="aurora aurora-b" />
      <span className="aurora aurora-c" />
      {/* Kontur, berpusat di sekitar orbit (kanan atas di HP, kanan tengah di laptop) */}
      <Contours className="absolute top-[-18%] right-[-55%] w-[150%] max-w-none sm:right-[-30%] sm:w-[110%] lg:top-1/2 lg:right-[-12%] lg:w-[78%] lg:-translate-y-1/2" />
      {/* Sorot kursor */}
      <span className="art-spot" />
    </div>
  );
}
