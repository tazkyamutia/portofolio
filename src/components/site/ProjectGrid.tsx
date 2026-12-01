"use client";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { Project } from "@prisma/client";
import type { Dict } from "@/lib/i18n";
import Cover from "./Cover";
import { useReducedSafe } from "./useReducedSafe";

function Card({ p, i, wide, tr }: { p: Project; i: number; wide: boolean; tr: Dict["work"] }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Parallax: gambar bergerak lebih lambat dari kartunya
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-7%", "7%"]);

  return (
    <Link ref={ref} href={`/proyek/${p.slug}`} className={`group block ${wide ? "md:col-span-2" : ""}`}>
      <div
        className={`relative overflow-hidden rounded-2xl border border-line bg-surface transition-transform duration-300 group-hover:-translate-y-0.5 ${
          wide ? "aspect-[16/10] md:aspect-[21/9]" : "aspect-[16/10]"
        }`}
      >
        <motion.div style={{ y }} className="absolute inset-[-8%_0]">
          <div className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.03]">
            <Cover src={p.coverUrl} title={p.title} className="object-top" />
          </div>
        </motion.div>
      </div>
      <div className="mt-5 grid grid-cols-[1fr_auto] gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs text-muted">
            {String(i + 1).padStart(2, "0")} · {p.subtitle}
          </p>
          <h3 className="mt-2 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-none">{p.title}</h3>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{p.summary}</p>
          {p.tech ? (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label={tr.tech}>
              {p.tech.split(",").map((t) => (
                <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted">
                  {t.trim()}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <span className="flex flex-col items-end gap-3 text-sm text-muted">
          {p.year}
          <span className="grid size-11 place-items-center rounded-full border border-line transition-all duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-bg">
            <span className="transition-transform duration-300 group-hover:-rotate-45" aria-hidden>
              →
            </span>
          </span>
        </span>
      </div>
    </Link>
  );
}

export default function ProjectGrid({ projects, tr }: { projects: Project[]; tr: Dict["work"] }) {
  return (
    <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
      {projects.map((p, i) => (
        <Card key={p.id} p={p} i={i} wide={i === 0} tr={tr} />
      ))}
    </div>
  );
}
