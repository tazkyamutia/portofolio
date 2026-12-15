"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@prisma/client";
import type { Dict } from "@/lib/i18n";
import Cover from "./Cover";

// Lebar kartu bergantian supaya ritmenya seperti susunan foto di meja, bukan grid kaku.
// Kartu dibuat lebar: sekitar tiga kartu per layar, jadi tiap proyek tampil sekali per baris, tidak berulang-ulang.
const widths = ["w-[22rem] lg:w-[26rem]", "w-[19rem] lg:w-[22rem]", "w-[20.5rem] lg:w-[24rem]"];

function Card({ p, i, total, tr, hidden }: { p: Project; i: number; total: number; tr: Dict["work"]; hidden?: boolean }) {
  return (
    <Link
      href={`/proyek/${p.slug}`}
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      className={`group mr-4 block shrink-0 md:mr-5 ${widths[i % widths.length]}`}
    >
      <div className="relative h-44 overflow-hidden rounded-xl border border-line bg-surface lg:h-52">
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
        <span className="font-serif text-base leading-tight font-semibold md:text-lg">{p.title}</span>
        <span className="font-mono text-[11px] tracking-[0.14em] whitespace-nowrap text-muted uppercase">
          {String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
      <p className="mt-1 line-clamp-2 text-sm text-muted">{p.subtitle}</p>
    </Link>
  );
}

/*
  Dua baris kartu proyek yang terus bergeser berlawanan arah.
  Berhenti saat disorot atau difokus keyboard. Baris kedua hanya dekoratif
  (disembunyikan dari pembaca layar), semua proyek sudah ada di baris pertama.
*/
function Row({ projects, all, tr, reverse, dur, decorative }: { projects: Project[]; all: Project[]; tr: Dict["work"]; reverse?: boolean; dur: number; decorative?: boolean }) {
  // Isi minimal 6 kartu lebar per separuh track: cukup menutup layar lebar tanpa celah, kecepatan tetap sama
  let filled = projects;
  while (filled.length && filled.length < 6) filled = [...filled, ...projects];
  const loop = [...filled, ...filled];
  return (
    <div className="reel-row overflow-hidden" aria-hidden={decorative || undefined}>
      <div className={`marquee-track ${reverse ? "reverse" : ""}`} style={{ ["--dur" as string]: `${dur}s` }}>
        {loop.map((p, i) => (
          <Card key={i} p={p} i={all.indexOf(p)} total={all.length} tr={tr} hidden={decorative || i >= projects.length} />
        ))}
      </div>
    </div>
  );
}

// Alamat yang tampil di bilah browser: domain demo bila ada, selain itu halaman studi kasusnya
const urlOf = (p: Project) => {
  try {
    if (p.demoUrl) return new URL(p.demoUrl).hostname.replace(/^www\./, "");
  } catch {}
  return `/proyek/${p.slug}`;
};

/*
  HP: daftar proyek ke bawah (bukan digeser ke samping).
  - Tiap kartu muncul saat masuk layar: naik dari bawah dengan sedikit miring bergantian.
  - Kartu yang berada di tengah layar menjadi "aktif": jendela browsernya menyala, alamat diketik,
    bilah muat menyapu, garis pindai turun, dan layarnya perlahan dijelajahi. Kartu lain redup.
  - Hanya 3 proyek ditampilkan dulu; tombol "Lihat semua" membuka sisanya dengan animasi.
  Semua efek memakai transform/opacity; status dipantau IntersectionObserver (tanpa hitung tiap scroll).
*/
const FIRST = 3;

function MobileReel({ projects, tr }: { projects: Project[]; tr: Dict["work"] }) {
  const list = useRef<HTMLOListElement>(null);
  const [cur, setCur] = useState(-1);
  const [all, setAll] = useState(false);
  const total = projects.length;
  const shown = all ? projects : projects.slice(0, FIRST);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-i]"));
    // Muncul saat masuk layar (sekali saja)
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            reveal.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    // Aktif = kartu yang melewati pita tengah layar
    const center = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setCur(Number((e.target as HTMLElement).dataset.i));
        }),
      { rootMargin: "-42% 0px -42% 0px" }
    );
    items.forEach((it) => {
      if (!it.classList.contains("is-in")) reveal.observe(it);
      center.observe(it);
    });
    return () => {
      reveal.disconnect();
      center.disconnect();
    };
  }, [all]);

  return (
    <div className="wrap md:hidden">
      <ol ref={list} className="grid gap-9">
        {shown.map((p, i) => (
          <li key={p.id} data-i={i} className={`reel-v-item ${i % 2 ? "is-odd" : ""}`} style={{ ["--k" as string]: i >= FIRST ? i - FIRST : 0 }}>
            <Link href={`/proyek/${p.slug}`} className={`reel-m-card group block ${cur === i ? "is-on" : ""}`}>
              {/* Jendela browser mini */}
              <div className="reel-m-window relative overflow-hidden rounded-xl border border-line bg-surface">
                <div className="flex h-7 items-center gap-2 border-b border-line bg-bg/60 px-2.5">
                  <span aria-hidden className="flex gap-1">
                    <span className="size-1.5 rounded-full bg-accent" />
                    <span className="size-1.5 rounded-full bg-muted/60" />
                    <span className="size-1.5 rounded-full bg-muted/30" />
                  </span>
                  <span className="flex h-[18px] min-w-0 flex-1 items-center rounded-full bg-surface px-2 font-mono text-[11px] text-muted">
                    <span aria-hidden className="mr-1 text-accent">⌁</span>
                    <span key={cur === i ? "on" : "off"} className="reel-m-url overflow-hidden whitespace-nowrap" style={{ ["--n" as string]: urlOf(p).length }}>
                      {urlOf(p)}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-muted tabular-nums">
                    {String(i + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
                  </span>
                </div>
                <span aria-hidden key={cur === i ? "load-on" : "load-off"} className="reel-m-load absolute top-7 left-0 h-[2px] w-full origin-left bg-accent" />
                <div className="relative h-44 overflow-hidden">
                  <div className="reel-m-cover h-full w-full">
                    <Cover src={p.coverUrl} shot={p.demoUrl ? p.slug : undefined} title={p.title} className="object-left-top" />
                  </div>
                  <span aria-hidden className="reel-m-scan pointer-events-none absolute inset-x-0 top-0 h-10" />
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <span className="reel-m-title font-serif text-xl leading-tight font-semibold">{p.title}</span>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{p.subtitle}</p>
                </div>
                <span className="inline-flex min-h-10 shrink-0 items-center text-sm font-semibold text-accent">
                  <span className="sr-only">{tr.open}</span>
                  <span aria-hidden className="reel-m-arrow grid size-10 place-items-center rounded-full border border-line">
                    →
                  </span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ol>
      {total > FIRST ? (
        <button
          type="button"
          onClick={() => {
            // Saat diciutkan, kembalikan pandangan ke awal daftar supaya tidak "melompat" jauh
            if (all) list.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            setAll((v) => !v);
          }}
          aria-expanded={all}
          className="reel-v-more mt-9 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold transition-colors active:bg-surface"
        >
          {all ? tr.showLess : `${tr.showAll} · ${total}`}
          <span aria-hidden className={`inline-block transition-transform duration-300 ${all ? "rotate-180" : ""}`}>
            ↓
          </span>
        </button>
      ) : null}
    </div>
  );
}

export default function WorksReel({ projects, tr }: { projects: Project[]; tr: Dict["work"] }) {
  // Tombol jeda: pengunjung touch/keyboard juga bisa menghentikan baris yang bergerak (WCAG 2.2.2)
  const [paused, setPaused] = useState(false);
  if (!projects.length) return null;
  const second = [...projects.slice(Math.ceil(projects.length / 2)), ...projects.slice(0, Math.ceil(projects.length / 2))];
  return (
    <>
      <MobileReel projects={projects} tr={tr} />
      {/* Laptop: dua baris berlawanan arah (desain asli), ukuran kartu dibuat lebih ringkas */}
      <div className={`reel hidden md:block ${paused ? "is-paused" : ""}`}>
        <div className="wrap -mt-6 mb-6 flex justify-end">
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            aria-pressed={paused}
            className="group inline-flex min-h-10 items-center gap-2 rounded-full border border-line py-1 pr-4 pl-1.5 text-[13px] text-muted transition-colors hover:border-accent hover:text-ink focus-visible:border-accent"
          >
            <span className="grid size-7 place-items-center rounded-full bg-bg text-ink transition-colors group-hover:bg-accent group-hover:text-accent-ink">
              {paused ? (
                <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
                  <path d="M5 3v10l8-5z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
                  <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" fill="currentColor" />
                </svg>
              )}
            </span>
            {paused ? tr.play : tr.pause}
          </button>
        </div>
        <div className="grid gap-10">
          <Row projects={projects} all={projects} tr={tr} dur={100} />
          <Row projects={second} all={projects} tr={tr} dur={120} reverse decorative />
        </div>
      </div>
    </>
  );
}
