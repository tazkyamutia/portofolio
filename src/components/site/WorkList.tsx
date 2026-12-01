"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import type { Project } from "@prisma/client";
import Cover from "./Cover";

// Daftar proyek: saat kursor di atas baris, pratinjau gambar mengikuti kursor (desktop).
export default function WorkList({ projects }: { projects: Project[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28 });
  const sy = useSpring(y, { stiffness: 260, damping: 28 });

  const onMove = (e: React.MouseEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };

  const current = projects.find((p) => p.id === hover);

  return (
    <div ref={box} className="relative" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <ul className="border-t border-line">
        {projects.map((p, i) => (
          <li key={p.id} className="border-b border-line">
            <Link
              href={`/proyek/${p.slug}`}
              onMouseEnter={() => setHover(p.id)}
              onFocus={() => setHover(p.id)}
              onBlur={() => setHover(null)}
              className="group grid gap-4 py-7 transition-colors md:grid-cols-[3rem_1fr_auto] md:items-center md:gap-8 md:py-9"
            >
              <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0">
                <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl md:hidden">
                  <Cover src={p.coverUrl} title={p.title} />
                </div>
                <h3 className="font-serif text-[clamp(2rem,4vw,3.25rem)] leading-none transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] md:group-hover:translate-x-2">
                  {p.title}
                </h3>
                <p className="mt-2 text-muted">{p.subtitle}</p>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed">{p.summary}</p>
                {p.tech ? (
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label="Teknologi">
                    {p.tech.split(",").map((t) => (
                      <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted">
                        {t.trim()}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <span className="flex items-center gap-4 text-sm text-muted md:flex-col md:items-end">
                {p.year}
                <span className="grid size-11 place-items-center rounded-full border border-line transition-all duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-bg">
                  <span className="transition-transform duration-300 group-hover:-rotate-45" aria-hidden>→</span>
                  <span className="sr-only">Buka studi kasus {p.title}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {current ? (
          <motion.div
            key={current.id}
            className="pointer-events-none absolute z-10 hidden aspect-[16/10] w-[340px] overflow-hidden rounded-xl border border-line shadow-2xl lg:block"
            style={{ left: sx, top: sy, x: 40, y: "-50%" }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25 }}
          >
            <Cover src={current.coverUrl} title={current.title} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
