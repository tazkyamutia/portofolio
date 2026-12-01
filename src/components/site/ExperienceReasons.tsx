/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { Experience } from "@prisma/client";

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
// Posisi zig-zag: kiri, tengah, kanan, tengah, ...
const place = ["md:mr-auto", "md:mx-auto", "md:ml-auto", "md:mx-auto"];

/* Teks yang "teracak" sebentar lalu tersusun kembali saat kartu disorot */
function Scramble({ text, run }: { text: string; run: number }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (!run) return;
    let n = 0;
    const id = window.setInterval(() => {
      setShown(
        text
          .split("")
          .map((c, i) => (c === " " || i < n ? c : letters[Math.floor(Math.random() * letters.length)]))
          .join("")
      );
      n += 1;
      if (n > text.length) {
        window.clearInterval(id);
        setShown(text);
      }
    }, 28);
    return () => window.clearInterval(id);
  }, [run, text]);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{shown}</span>
    </>
  );
}

type TeamLabels = { team: string; teamHint: string; close: string; profileOf: string };
type Person = { name: string; role: string; photo: string; ig: string; li: string; web: string };

const linkBtn =
  "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink";

/*
  Foto anggota tim yang saling menumpuk, berurutan sesuai struktur organisasi.
  Sorot = label nama dan peran. Klik = panel detail dengan tautan Instagram, LinkedIn, dan web.
*/
function Team({ raw, labels, on }: { raw: string; labels: TeamLabels; on: boolean }) {
  const [sel, setSel] = useState<number | null>(null);
  const panelId = `team-${useId().replace(/:/g, "")}`;
  const people: Person[] = (raw ?? "")
    .split(/\r?\n/)
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter(([name, , photo]) => name && photo)
    .map(([name, role = "", photo, ig = "", li = "", web = ""]) => ({ name, role, photo, ig, li, web }));

  useEffect(() => {
    if (sel === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSel(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel]);

  if (!people.length) return null;
  const p = sel !== null ? people[sel] : null;
  const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];

  return (
    <div className="mt-5">
      <p className={`mb-2 flex flex-wrap items-baseline gap-x-2 font-mono text-[10px] tracking-[0.15em] uppercase ${on ? "" : "text-muted"}`}>
        <span>
          {labels.team} · {people.length}
        </span>
        <span className="tracking-[0.06em] normal-case opacity-70">· {labels.teamHint}</span>
      </p>
      <ul className="flex flex-wrap items-center gap-y-1.5 pl-2.5">
        {people.map((m, k) => (
          <li key={m.name} className="group/av relative -ml-2.5 hover:z-10 focus-within:z-10">
            <button
              type="button"
              onClick={() => setSel((s) => (s === k ? null : k))}
              aria-expanded={sel === k}
              aria-controls={panelId}
              aria-label={`${labels.profileOf} ${m.name}, ${m.role}`}
              className="block rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <img
                src={m.photo}
                alt=""
                loading="lazy"
                className={`size-8 rounded-full border-2 bg-surface object-cover object-top transition-transform duration-300 group-hover/av:-translate-y-1 group-hover/av:scale-110 sm:size-9 md:size-10 ${
                  sel === k ? "-translate-y-1 scale-110 border-accent" : "border-bg"
                }`}
              />
            </button>
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 rounded-md bg-ink px-2.5 py-1.5 text-center whitespace-nowrap text-bg opacity-0 shadow-lg transition-all duration-200 group-hover/av:translate-y-0 group-hover/av:opacity-100 group-focus-within/av:translate-y-0 group-focus-within/av:opacity-100"
            >
              <span className="block text-xs font-semibold">{m.name}</span>
              <span className="block font-mono text-[10px] opacity-70">{m.role}</span>
            </span>
          </li>
        ))}
      </ul>

      {/* Panel detail: membuka mulus lewat grid-rows 0fr → 1fr */}
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-out ${p ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="min-h-0 overflow-hidden">
          {p ? (
            <div key={p.name} className="team-detail relative flex flex-wrap items-center gap-x-3.5 gap-y-3 rounded-xl border border-line bg-surface p-3 text-ink">
              <img src={p.photo} alt="" className="size-14 shrink-0 rounded-lg object-cover object-top" />
              <div className="min-w-0 flex-1 pr-7">
                <p className="text-sm leading-tight font-semibold">{p.name}</p>
                <p className="mt-0.5 font-mono text-[10px] leading-snug tracking-[0.08em] text-muted uppercase">{p.role}</p>
              </div>
              <div className="flex basis-full flex-wrap gap-1.5">
                  {p.ig ? (
                    <a href={p.ig} target="_blank" rel="noreferrer" className={linkBtn} aria-label={`Instagram ${p.name}`}>
                      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
                      </svg>
                      Instagram
                    </a>
                  ) : null}
                  {p.li ? (
                    <a href={p.li} target="_blank" rel="noreferrer" className={linkBtn} aria-label={`LinkedIn ${p.name}`}>
                      <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden>
                        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm7 0h3.8v1.6h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4V9.5Z" />
                      </svg>
                      LinkedIn
                    </a>
                  ) : null}
                  {p.web ? (
                    <a href={p.web} target="_blank" rel="noreferrer" className={linkBtn}>
                      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                        <circle cx="12" cy="12" r="9" />
                        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
                      </svg>
                      {host(p.web)}
                    </a>
                  ) : null}
                </div>
              <button
                type="button"
                onClick={() => setSel(null)}
                aria-label={labels.close}
                className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
              >
                <span aria-hidden className="text-lg leading-none">×</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Reason({ e, i, tr }: { e: Experience; i: number; tr: TeamLabels }) {
  const box = useRef<HTMLDivElement>(null);
  const blob = useRef<HTMLSpanElement>(null);
  const tile = useRef<HTMLDivElement>(null);
  const xray = useRef<HTMLSpanElement>(null);
  const [run, setRun] = useState(0);
  const [on, setOn] = useState(false);

  const canAnimate = () =>
    window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Lingkaran rose tumbuh dari titik masuk kursor, lalu mengecil ke titik keluar
  const enter = (ev: React.PointerEvent) => {
    const el = box.current;
    const b = blob.current;
    if (!el || !b) return;
    const r = el.getBoundingClientRect();
    const size = Math.hypot(r.width, r.height) * 2.2;
    b.style.transition = "none";
    b.style.width = b.style.height = `${size}px`;
    b.style.left = `${ev.clientX - r.left}px`;
    b.style.top = `${ev.clientY - r.top}px`;
    b.style.transform = "translate(-50%,-50%) scale(0)";
    void b.offsetWidth;
    b.style.transition = "transform .55s cubic-bezier(.2,.7,.2,1), left .55s cubic-bezier(.2,.7,.2,1), top .55s cubic-bezier(.2,.7,.2,1)";
    b.style.left = `${r.width / 2}px`;
    b.style.top = `${r.height / 2}px`;
    b.style.transform = "translate(-50%,-50%) scale(1)";
    setOn(true);
    if (canAnimate()) setRun((n) => n + 1);
  };
  const leave = (ev: React.PointerEvent) => {
    const el = box.current;
    const b = blob.current;
    if (!el || !b) return;
    const r = el.getBoundingClientRect();
    b.style.left = `${ev.clientX - r.left}px`;
    b.style.top = `${ev.clientY - r.top}px`;
    b.style.transform = "translate(-50%,-50%) scale(0)";
    setOn(false);
  };

  // Kotak "x-ray" yang mengikuti kursor di atas ubin nomor
  const moveTile = (ev: React.PointerEvent) => {
    const r = tile.current?.getBoundingClientRect();
    if (!r || !xray.current) return;
    xray.current.style.transform = `translate(${ev.clientX - r.left}px, ${ev.clientY - r.top}px) translate(-50%,-50%)`;
  };

  const initials = e.org
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <li className={`grid grid-cols-[5.5rem_1fr] overflow-hidden sm:grid-cols-[0.75fr_1.25fr] rounded-2xl border border-line md:w-[68%] lg:w-[58%] ${place[i % place.length]}`}>
      <div
        ref={tile}
        onPointerMove={moveTile}
        className="group/tile relative grid min-h-48 place-items-center overflow-hidden bg-accent-soft md:min-h-64"
        aria-hidden
      >
        {e.logoUrl ? (
          // Logo di atas kartu gading supaya warna aslinya tetap terbaca di latar gelap
          <span className="grid aspect-square w-[62%] max-w-36 place-items-center rounded-2xl bg-[#fbf3ee] p-[12%] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover/tile:-rotate-3">
            <img src={e.logoUrl} alt="" className="h-full w-full object-contain" />
          </span>
        ) : (
          <span className="font-serif text-[clamp(2.25rem,7vw,5rem)] leading-none text-accent italic">{initials}</span>
        )}
        <span className="absolute top-4 left-4 font-mono text-xs text-ink/60">{String(i + 1).padStart(2, "0")}</span>
        <span
          ref={xray}
          className="pointer-events-none absolute top-0 left-0 size-20 rounded-lg bg-accent opacity-0 mix-blend-difference transition-opacity duration-200 group-hover/tile:opacity-100"
        />
      </div>

      <div
        ref={box}
        onPointerEnter={enter}
        onPointerLeave={leave}
        className="relative flex flex-col justify-between gap-6 overflow-hidden bg-bg p-5 md:p-7"
      >
        <span ref={blob} aria-hidden className="pointer-events-none absolute rounded-full bg-accent" style={{ transform: "translate(-50%,-50%) scale(0)" }} />
        <div className={`relative transition-colors duration-300 ${on ? "text-accent-ink" : ""}`}>
          <p className={`font-mono text-[11px] tracking-[0.15em] uppercase ${on ? "" : "text-muted"}`}>
            {e.period}
            {e.kind ? ` · ${e.kind}` : ""}
          </p>
          <h3 className="mt-3 font-serif text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.05] font-semibold">
            <Scramble text={e.org} run={run} />
          </h3>
        </div>
        <div className={`relative transition-colors duration-300 ${on ? "text-accent-ink" : ""}`}>
          <p className="text-[15px] font-semibold">{e.title}</p>
          {e.description ? <p className={`mt-1.5 text-sm leading-relaxed ${on ? "" : "text-muted"}`}>{e.description}</p> : null}
          <Team raw={e.team} labels={tr} on={on} />
        </div>
      </div>
    </li>
  );
}

/* Pengalaman dalam susunan zig-zag; tiap kartu punya efek sorot rose dan teks teracak. */
export default function ExperienceReasons({ items, tr }: { items: Experience[]; tr: TeamLabels }) {
  return (
    <ol className="grid gap-6 md:gap-8">
      {items.map((e, i) => (
        <Reason key={e.id} e={e} i={i} tr={tr} />
      ))}
    </ol>
  );
}
