"use client";
import { useEffect, useRef, useState } from "react";

/*
  Pembungkus yang menambah kelas "is-in" saat masuk layar (sekali saja).
  Sebelum JavaScript jalan tidak ada kelas apa pun, jadi isi tetap terlihat tanpa JS;
  setelah terpasang ("will-in"), CSS boleh menyembunyikan lalu memunculkannya.
*/
export default function InView({
  children,
  className = "",
  threshold = 0.15,
}: {
  children: React.ReactNode;
  className?: string;
  threshold?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"" | "will-in" | "is-in">("");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setState("will-in");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setState("is-in");
        io.disconnect();
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return (
    <div ref={ref} className={`${className} ${state}`}>
      {children}
    </div>
  );
}

/*
  Alur kerja singkat: Pahami → Rancang → Bangun → Uji.
  Garis penghubung tergambar, titik-titik menyala berurutan, lalu satu titik cahaya
  terus berjalan pelan di sepanjang garis (seperti data yang mengalir).
*/
export function ProcessStrip({ steps }: { steps: readonly string[] }) {
  return (
    <ol className="proc relative mt-8 grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      <span aria-hidden className="proc-line absolute top-[13px] right-[12.5%] left-[12.5%] h-px bg-line">
        <span className="proc-fill absolute inset-0 origin-left bg-accent" />
        <span className="proc-pulse absolute top-1/2 left-0 size-1.5 -translate-y-1/2 rounded-full bg-ink" />
      </span>
      {steps.map((s, k) => (
        <li key={s} className="proc-step relative flex flex-col items-center gap-2 text-center" style={{ ["--k" as string]: k }}>
          <span className="proc-dot relative grid size-[27px] place-items-center rounded-full border border-line bg-bg font-mono text-[11px] text-muted">
            {String(k + 1).padStart(2, "0")}
          </span>
          <span className="text-[13px] leading-tight">{s}</span>
        </li>
      ))}
    </ol>
  );
}
