"use client";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { Project } from "@prisma/client";
import type { Dict } from "@/lib/i18n";
import Cover from "./Cover";
import { useReducedSafe } from "./useReducedSafe";

const ease = [0.2, 0.7, 0.2, 1] as const;
// Proporsi gambar bergantian supaya ritmenya tidak monoton
const ratios = ["aspect-[16/10]", "aspect-[4/3]", "aspect-[16/9]"];

function Feature({ p, i, tr }: { p: Project; i: number; tr: Dict["work"] }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-6%", "6%"]);
  const flip = i % 2 === 1;
  const tall = ratios[i % ratios.length] === "aspect-[4/3]";

  return (
    <article
      ref={ref}
      className={`grid items-center gap-8 md:gap-14 ${tall ? "md:grid-cols-[0.8fr_1fr]" : "md:grid-cols-[1.35fr_1fr]"} ${
        flip ? "md:[&>*:first-child]:order-2" : ""
      }`}
    >
      <Link href={`/proyek/${p.slug}`} className="group block" aria-label={`${tr.open}: ${p.title}`}>
        <div className={`relative overflow-hidden rounded-2xl border border-line bg-surface ${ratios[i % ratios.length]}`}>
          <motion.div style={{ y }} className="absolute inset-[-7%_0]">
            <div className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.03]">
              <Cover src={p.coverUrl} shot={p.demoUrl ? p.slug : undefined} title={p.title} className="object-left-top" />
            </div>
          </motion.div>
        </div>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-15% 0px" }}
        transition={{ duration: 0.8, ease }}
      >
        <p className="font-mono text-xs tracking-wide text-muted">
          <span className="text-accent">{String(i + 1).padStart(2, "0")}</span> — {p.subtitle}
        </p>
        <h3 className="mt-4 font-serif text-[clamp(2rem,3.8vw,3.25rem)] leading-[0.95] font-semibold">{p.title}</h3>
        <p className="mt-5 max-w-md leading-relaxed text-muted">{p.summary}</p>
        {p.tech ? (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={tr.tech}>
            {p.tech.split(",").map((t) => (
              <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                {t.trim()}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
          <Link href={`/proyek/${p.slug}`} className="group inline-flex min-h-11 items-center gap-2 text-ink">
            <span className="link-draw">{tr.open}</span>
            <span className="text-accent transition-transform group-hover:translate-x-1" aria-hidden>
              →
            </span>
          </Link>
          {p.demoUrl ? (
            <a href={p.demoUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-muted hover:text-ink">
              <span className="link-draw">{tr.visit}</span>
              <span aria-hidden>↗︎</span>
            </a>
          ) : null}
        </div>
      </motion.div>
    </article>
  );
}

/* Tiga proyek unggulan tampil editorial berselang-seling; sisanya daftar ringkas. */
export default function ProjectShowcase({ projects, tr }: { projects: Project[]; tr: Dict["work"] }) {
  const featured = projects.slice(0, 3);
  const rest = projects.slice(3);
  return (
    <div>
      <div className="grid gap-24 md:gap-32">
        {featured.map((p, i) => (
          <Feature key={p.id} p={p} i={i} tr={tr} />
        ))}
      </div>

      {rest.length ? (
        <div className="mt-28">
          <h3 className="eyebrow mb-4">{tr.more}</h3>
          <ul className="border-t border-line">
            {rest.map((p) => (
              <li key={p.id} className="border-b border-line">
                <Link
                  href={`/proyek/${p.slug}`}
                  className="group grid min-h-16 items-center gap-1 py-5 md:grid-cols-[1fr_1.3fr_auto] md:gap-8"
                >
                  <span className="font-serif text-xl font-semibold transition-transform duration-300 group-hover:translate-x-1 md:text-2xl">
                    {p.title}
                  </span>
                  <span className="text-sm text-muted">{p.subtitle}</span>
                  <span className="hidden text-accent transition-transform duration-300 group-hover:translate-x-1 md:block" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
