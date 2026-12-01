"use client";
import Link from "next/link";
import type { Project } from "@prisma/client";
import type { Dict } from "@/lib/i18n";
import Cover from "./Cover";

// Lebar kartu bergantian supaya ritmenya seperti susunan foto di meja, bukan grid kaku
const widths = ["w-[17rem] md:w-[24rem]", "w-[13rem] md:w-[17rem]", "w-[15rem] md:w-[20rem]"];

function Card({ p, i, tr, hidden }: { p: Project; i: number; tr: Dict["work"]; hidden?: boolean }) {
  return (
    <Link
      href={`/proyek/${p.slug}`}
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      className={`group mr-5 block shrink-0 md:mr-7 ${widths[i % widths.length]}`}
    >
      <div className="relative h-44 overflow-hidden rounded-xl border border-line bg-surface md:h-60">
        <div className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.05]">
          <Cover src={p.coverUrl} shot={p.demoUrl ? p.slug : undefined} title={p.title} className="object-left-top" />
        </div>
        {/* Lapisan rose saat disorot */}
        <div className="absolute inset-0 flex items-end bg-[color-mix(in_srgb,var(--accent)_82%,transparent)] p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="text-sm font-semibold text-accent-ink">
            {tr.open} <span aria-hidden>→</span>
          </span>
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <span className="font-serif text-lg leading-tight font-semibold md:text-xl">{p.title}</span>
        <span className="font-mono text-[10px] tracking-[0.15em] whitespace-nowrap text-muted uppercase">
          {String(i + 1).padStart(2, "0")}
        </span>
      </div>
      <p className="mt-1 line-clamp-1 text-sm text-muted">{p.subtitle}</p>
    </Link>
  );
}

/*
  Dua baris kartu proyek yang terus bergeser berlawanan arah.
  Berhenti saat disorot atau difokus keyboard. Baris kedua hanya dekoratif
  (disembunyikan dari pembaca layar), semua proyek sudah ada di baris pertama.
*/
function Row({ projects, tr, reverse, dur, decorative }: { projects: Project[]; tr: Dict["work"]; reverse?: boolean; dur: number; decorative?: boolean }) {
  let filled = projects;
  while (filled.length && filled.length < 8) filled = [...filled, ...projects];
  const loop = [...filled, ...filled];
  return (
    <div className="reel-row overflow-hidden" aria-hidden={decorative || undefined}>
      <div className={`marquee-track ${reverse ? "reverse" : ""}`} style={{ ["--dur" as string]: `${dur}s` }}>
        {loop.map((p, i) => (
          <Card key={i} p={p} i={i % projects.length} tr={tr} hidden={decorative || i >= projects.length} />
        ))}
      </div>
    </div>
  );
}

export default function WorksReel({ projects, tr }: { projects: Project[]; tr: Dict["work"] }) {
  if (!projects.length) return null;
  const second = [...projects.slice(Math.ceil(projects.length / 2)), ...projects.slice(0, Math.ceil(projects.length / 2))];
  return (
    <div className="grid gap-10 md:gap-14">
      <Row projects={projects} tr={tr} dur={100} />
      <Row projects={second} tr={tr} dur={120} reverse decorative />
    </div>
  );
}
