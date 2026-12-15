/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useRef, useState } from "react";
import type { Experience as ExperienceRow } from "@prisma/client";

type Experience = ExperienceRow & { roles?: string };
import MemberSheet from "./MemberSheet";
import RoleList, { type CertLabels } from "./RoleList";

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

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

type TeamLabels = { team: string; teamHint: string; close: string; profileOf: string; meTag: string; prev: string; next: string } & CertLabels;
type Person = { name: string; role: string; photo: string; ig: string; li: string; web: string };


/*
  Foto anggota tim yang saling menumpuk, berurutan sesuai struktur organisasi.
  Sorot = label nama dan peran. Klik = panel detail dengan tautan Instagram, LinkedIn, dan web.
*/
function Team({ raw, org, labels, on, shown, armed, me }: { raw: string; org: string; labels: TeamLabels; on: boolean; shown: boolean; armed: boolean; me: string }) {
  const [sel, setSel] = useState<number | null>(null);
  const [count, setCount] = useState(0);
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

  // Angka "TIM · n" menghitung naik seiring foto-foto muncul
  const n = people.length;
  useEffect(() => {
    if (!shown || !n) return;
    let raf = 0;
    const start = performance.now() + 250;
    const dur = n * 110 + 200;
    const tick = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - start) / dur));
      setCount(Math.round(k * n));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shown, n]);

  // Garis bagan dihitung dari posisi foto sebenarnya (ikut menyesuaikan lebar layar)
  const chart = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [wires, setWires] = useState("");
  useEffect(() => {
    const el = chart.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const nodes = Array.from(el.querySelectorAll<HTMLElement>("[data-node] > button"));
      if (nodes.length < 2) return;
      // Pakai ukuran tata letak (offset), bukan posisi saat animasi sedang berjalan
      const pos = nodes.map((b) => {
        let x = 0;
        let y = 0;
        let n: HTMLElement | null = b;
        while (n && n !== el) {
          x += n.offsetLeft;
          y += n.offsetTop;
          n = n.offsetParent as HTMLElement | null;
        }
        return { cx: x + b.offsetWidth / 2, top: y, bottom: y + b.offsetHeight };
      });
      const [lead, ...rest] = pos;
      const busY = Math.round((lead.bottom + rest[0].top) / 2);
      const xs = rest.map((p) => p.cx);
      let d = `M${lead.cx} ${lead.bottom + 2}V${busY}M${Math.min(...xs)} ${busY}H${Math.max(...xs)}`;
      rest.forEach((p) => (d += `M${p.cx} ${busY}V${p.top - 2}`));
      setBox({ w: Math.round(r.width), h: Math.round(r.height) });
      setWires(d);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [n]);

  if (!people.length) return null;
  // Singkatan jabatan untuk pucuk bagan, mis. "Chief Executive Officer" -> "CEO"
  const abbr = (role: string) => {
    const w = role.split(/\s+/).filter(Boolean);
    return w.length > 1 ? w.map((x) => x[0]).join("").toUpperCase() : role;
  };
  const isMe = (name: string) => !!me && name.trim().toLowerCase() === me.trim().toLowerCase();

  return (
    <div>
      <p className={`mb-2 flex flex-wrap items-baseline gap-x-2 font-mono text-[11px] tracking-[0.14em] uppercase ${on ? "" : "text-muted"}`}>
        <span>
          {labels.team} · <span className="tabular-nums">{shown ? count : people.length}</span>
        </span>
        <span className="tracking-[0.06em] normal-case opacity-70">· {labels.teamHint}</span>
      </p>
      {/*
        Bagan organisasi mini: foto-foto "beterbangan" dari posisi acak lalu tersusun jadi bagan,
        garis penghubung tergambar, dan foto pemilik portofolio diberi label.
      */}
      <div ref={chart} className={`org relative pt-1 pb-7 ${shown ? "is-in" : armed ? "will-in" : ""} ${sel !== null ? "has-sel" : ""}`}>
        <svg aria-hidden className="org-lines pointer-events-none absolute top-0 left-0 overflow-visible" width={box.w} height={box.h}>
          <path d={wires} pathLength={1} fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {people.map((m, k) => {
          const lead = k === 0;
          const node = (
            <li
              key={m.name}
              data-node={k}
              className={`org-node group/av relative ${isMe(m.name) ? "is-me" : ""} ${sel === k ? "is-sel" : ""}`}
              style={{
                ["--k" as string]: k,
                ["--sx" as string]: `${((k * 53) % 140) - 70}px`,
                ["--sy" as string]: `${((k * 37) % 90) - (lead ? 10 : 70)}px`,
                ["--sr" as string]: `${((k * 29) % 50) - 25}deg`,
              }}
            >
              <button
                type="button"
                onClick={() => setSel((s) => (s === k ? null : k))}
                aria-haspopup="dialog"
                aria-label={`${labels.profileOf} ${m.name}, ${m.role}`}
                className="block rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <img
                  src={m.photo}
                  alt=""
                  loading="lazy"
                  className={`rounded-full border-2 bg-surface object-cover object-top transition-transform duration-300 group-hover/av:-translate-y-1 group-hover/av:scale-110 ${
                    lead ? "size-12 sm:size-13" : "size-8 min-[380px]:size-9"
                  } ${isMe(m.name) ? "border-accent" : "border-bg"}`}
                />
              </button>
              {lead ? (
                <span aria-hidden className="absolute top-1/2 left-full ml-2.5 -translate-y-1/2 font-mono text-[11px] tracking-[0.14em] whitespace-nowrap uppercase opacity-70">
                  {abbr(m.role)}
                </span>
              ) : null}
              {isMe(m.name) ? (
                <span
                  aria-hidden
                  className={`org-me-tag absolute top-full mt-2 rounded-full bg-accent px-2 py-0.5 font-mono text-[11px] tracking-[0.14em] whitespace-nowrap text-accent-ink uppercase ${
                    k >= people.length - 2 ? "right-0" : "left-1/2 -translate-x-1/2"
                  }`}
                >
                  ↑ {labels.meTag}
                </span>
              ) : null}
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 translate-y-1 rounded-md bg-ink px-2.5 py-1.5 text-center whitespace-nowrap text-bg opacity-0 shadow-lg transition-all duration-200 group-hover/av:translate-y-0 group-hover/av:opacity-100 group-focus-within/av:translate-y-0 group-focus-within/av:opacity-100"
              >
                <span className="block text-xs font-semibold">{m.name}</span>
                <span className="block font-mono text-[11px] opacity-70">{m.role}</span>
              </span>
            </li>
          );
          return lead ? (
            <ul key="lead" className="relative flex justify-center">
              {node}
            </ul>
          ) : null;
        })}
        <ul className="relative mt-8 flex items-start justify-between">
          {people.slice(1).map((m, j) => {
            const k = j + 1;
            return (
              <li
                key={m.name}
                data-node={k}
                className={`org-node group/av relative ${isMe(m.name) ? "is-me" : ""} ${sel === k ? "is-sel" : ""}`}
                style={{
                  ["--k" as string]: k,
                  ["--sx" as string]: `${((k * 53) % 140) - 70}px`,
                  ["--sy" as string]: `${((k * 37) % 90) - 70}px`,
                  ["--sr" as string]: `${((k * 29) % 50) - 25}deg`,
                }}
              >
                <button
                  type="button"
                  onClick={() => setSel((s) => (s === k ? null : k))}
                  aria-haspopup="dialog"
                  aria-label={`${labels.profileOf} ${m.name}, ${m.role}`}
                  className="block rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <img
                    src={m.photo}
                    alt=""
                    loading="lazy"
                    className={`size-8 rounded-full border-2 bg-surface object-cover object-top transition-transform duration-300 group-hover/av:-translate-y-1 group-hover/av:scale-110 min-[380px]:size-9 ${
                      isMe(m.name) ? "border-accent" : "border-bg"
                    }`}
                  />
                </button>
                {isMe(m.name) ? (
                  <span
                    aria-hidden
                    className={`org-me-tag absolute top-full mt-2 rounded-full bg-accent px-2 py-0.5 font-mono text-[11px] tracking-[0.14em] whitespace-nowrap text-accent-ink uppercase ${
                      k >= people.length - 2 ? "right-0" : "left-1/2 -translate-x-1/2"
                    }`}
                  >
                    ↑ {labels.meTag}
                  </span>
                ) : null}
                <span
                  aria-hidden
                  className={`pointer-events-none absolute bottom-full z-20 mb-2 translate-y-1 rounded-md bg-ink px-2.5 py-1.5 text-center whitespace-nowrap text-bg opacity-0 shadow-lg transition-all duration-200 group-hover/av:translate-y-0 group-hover/av:opacity-100 group-focus-within/av:translate-y-0 group-focus-within/av:opacity-100 ${
                    j < 2 ? "left-0" : j > people.length - 4 ? "right-0" : "left-1/2 -translate-x-1/2"
                  }`}
                >
                  <span className="block text-xs font-semibold">{m.name}</span>
                  <span className="block font-mono text-[11px] opacity-70">{m.role}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {sel !== null ? (
        <MemberSheet
          people={people}
          index={sel}
          org={org}
          labels={{ close: labels.close, prev: labels.prev, next: labels.next }}
          onIndex={setSel}
          onClose={() => setSel(null)}
        />
      ) : null}
    </div>
  );
}

function Reason({ e, i, tr, me }: { e: Experience; i: number; tr: TeamLabels; me: string }) {
  const card = useRef<HTMLLIElement>(null);
  const [run, setRun] = useState(0);
  const [lit, setLit] = useState(false);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);
  const current = /sekarang|saat ini|kini|now|present/i.test(e.period);

  /*
    Efek "menyala": seberkas cahaya menelusuri tepi kartu satu putaran, kilau tipis melintasi logo,
    kartu sedikit terangkat, dan nama organisasi teracak lalu tersusun kembali.
    Laptop: saat disorot mouse. HP: sekali saat kartu sampai di tengah layar.
  */
  const light = (ms = 2300) => {
    setLit(false);
    requestAnimationFrame(() => {
      setLit(true);
      setRun((n) => n + 1);
    });
    if (ms) window.setTimeout(() => setLit(false), ms);
  };

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    setArmed(true);
    // Tim tersusun saat kartu masuk layar
    const reveal = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        setShown(true);
        reveal.disconnect();
      },
      { threshold: 0.2 }
    );
    reveal.observe(el);
    // Perangkat sentuh: menyala sekali saat kartu sampai di tengah layar
    let center: IntersectionObserver | null = null;
    if (!window.matchMedia("(pointer: fine)").matches) {
      center = new IntersectionObserver(
        ([en]) => {
          if (!en.isIntersecting) return;
          light();
          center?.disconnect();
        },
        { rootMargin: "-38% 0px -38% 0px" }
      );
      center.observe(el);
    }
    return () => {
      reveal.disconnect();
      center?.disconnect();
    };
  }, []);

  // Hanya mouse: ketukan di layar sentuh tidak memicu efek
  const enter = (ev: React.PointerEvent) => {
    if (ev.pointerType === "mouse") light(0);
  };
  const leave = (ev: React.PointerEvent) => {
    if (ev.pointerType === "mouse") setLit(false);
  };

  const roles = (e.roles ?? "")
    .split(/\r?\n/)
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter(([role]) => role)
    .map(([role, period = "", note = "", cert = ""]) => ({ role, period, note, cert }));

  const initials = e.org
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <li
      ref={card}
      onPointerEnter={enter}
      onPointerLeave={leave}
      className={`exp-card relative grid grid-cols-1 rounded-2xl border border-line sm:grid-cols-[10rem_1fr] lg:grid-cols-[12rem_1fr] ${lit ? "is-lit" : ""}`}
    >
      {/* Berkas cahaya yang menelusuri tepi kartu */}
      <span aria-hidden className="exp-trace pointer-events-none absolute -inset-px rounded-2xl" />
      <div className="exp-tile relative grid min-h-32 place-items-center overflow-hidden rounded-t-2xl bg-accent-soft sm:min-h-40 sm:rounded-l-2xl sm:rounded-tr-none md:min-h-48" aria-hidden>
        {e.logoUrl ? (
          // Logo di atas kartu gading supaya warna aslinya tetap terbaca di latar gelap
          <span className="exp-logo relative flex aspect-square w-20 items-center justify-center overflow-hidden rounded-2xl bg-[#fbf3ee] p-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] sm:w-[62%] sm:max-w-36 sm:p-[12%]">
            <img src={e.logoUrl} alt="" className="h-full w-full object-contain" />
            <span className="exp-sheen pointer-events-none absolute inset-0" />
          </span>
        ) : (
          <span className="font-serif font-semibold text-[clamp(2.25rem,7vw,5rem)] leading-none text-accent italic">{initials}</span>
        )}
        <span className="absolute top-4 left-4 font-mono text-xs text-ink/60">{String(i + 1).padStart(2, "0")}</span>
      </div>

      {/* Laptop lebar: teks di kiri, bagan tim di kanan, supaya kartu memanfaatkan lebar halaman */}
      <div className="relative grid gap-6 rounded-b-2xl bg-bg p-5 sm:rounded-r-2xl sm:rounded-bl-none md:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-10 lg:px-9 lg:py-7">
        <div className="relative flex flex-col gap-6">
        <div className="relative">
          <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
            {current ? <span className="live-dot" aria-hidden /> : null}
            {e.period}
            {e.kind ? ` · ${e.kind}` : ""}
          </p>
          <h3 className="mt-3 h-card">
            <Scramble text={e.org} run={run} />
          </h3>
        </div>
        <div className="relative">
          {roles.length ? null : <p className="text-[15px] font-semibold">{e.title}</p>}
          {e.description ? <p className={`max-w-md text-sm leading-relaxed text-muted ${roles.length ? "" : "mt-1.5"}`}>{e.description}</p> : null}
        </div>
        </div>
        <div className="relative lg:border-l lg:border-line lg:pl-10">
          {roles.length ? (
            <RoleList roles={roles} labels={tr} />
          ) : (
            <Team raw={e.team} org={e.org} labels={tr} on={false} shown={shown} armed={armed} me={me} />
          )}
        </div>
      </div>
    </li>
  );
}

type FolderLabels = TeamLabels & { label: string; folderOpen: string; folderClose: string; folderHint: string; files: string; paperOpen: string };

/*
  Pembuka section: map kaca bertuliskan "Pengalaman ↗". Lembar-lembar kertas di dalamnya
  (satu per pengalaman) mengintip dari balik sampul, dan tiap pengalaman punya tab di sisi kanan.
  Saat di-scroll sampai tengah layar (atau diklik / lewat tab), sampul depan terbuka ke depan,
  kertas terangkat, dan daftar kartu pengalaman terbentang di bawahnya.
*/
export default function ExperienceReasons({ items, tr, me = "" }: { items: Experience[]; tr: FolderLabels; me?: string }) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const folder = useRef<HTMLDivElement>(null);

  // Map terbuka sendiri sekali, saat sampai di sekitar tengah layar. Setelah itu tetap bisa ditutup/dibuka lewat klik.
  useEffect(() => {
    const el = folder.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        setOpen(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -35% 0px", threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (i: number | null) => {
    setOpen(true);
    if (i === null) return;
    // Tunggu daftar terbentang, lalu gulir ke kartu yang dipilih lewat tab
    window.setTimeout(() => {
      list.current?.children[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 650);
  };

  return (
    <div>
      <div className="flex flex-col items-center">
        <div ref={folder} className={`folder ${open ? "is-open" : ""}`} style={{ ["--n" as string]: Math.min(items.length, 4) }}>
          <span aria-hidden className="folder-back" />
          {/* Kertas: terselip di dalam map, lalu terbang keluar dan melayang berjajar di atasnya saat terbuka */}
          <span className="folder-papers">
            {items.slice(0, 4).map((e, i, arr) => (
              <span
                key={e.id}
                aria-hidden
                tabIndex={-1}
                onClick={() => go(i)}
                className="folder-paper"
                style={{ ["--i" as string]: i, ["--k" as string]: i - (arr.length - 1) / 2 }}
              >
                <span className="folder-paper-in">
                  <span className="folder-paper-top">
                    {e.logoUrl ? (
                      <span className="folder-paper-logo">
                        <img src={e.logoUrl} alt="" />
                      </span>
                    ) : null}
                    <span className="folder-paper-no">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="folder-paper-org">{e.org}</span>
                  {/* Periode sudah ada di kartu di bawah; kertas cukup jadi pintasan ke kartunya */}
                  <span className="folder-paper-meta">{tr.paperOpen}</span>
                </span>
              </span>
            ))}
          </span>
          <button
            type="button"
            className="folder-front"
            aria-expanded={open}
            aria-controls="exp-list"
            aria-label={open ? tr.folderClose : tr.folderOpen}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden className="folder-glare" />
            <span className="folder-label">
              {tr.label}
              <svg viewBox="0 0 24 24" className="folder-arrow" aria-hidden>
                <path d="M6 18L18 6M8 6h10v10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
              </svg>
            </span>
            <span className="folder-count">
              {items.length} {tr.files}
            </span>
          </button>
          {/* Tab di sisi kanan: satu per pengalaman, langsung menuju kartunya */}
          <span className="folder-tabs">
            {items.slice(0, 4).map((e, i) => (
              <button key={e.id} type="button" className="folder-tab" onClick={() => go(i)} aria-label={e.org}>
                <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </span>
        </div>
        <p className={`mt-5 font-mono text-[11px] tracking-[0.14em] text-muted uppercase transition-opacity duration-300 ${open ? "opacity-0" : ""}`}>
          {tr.folderHint}
        </p>
      </div>

      <div id="exp-list" className={`folder-drawer ${open ? "is-open" : ""}`} inert={!open}>
        <div className="min-h-0 overflow-hidden">
          <ol ref={list} className="grid gap-6 pt-10 md:gap-8 md:pt-14">
            {items.map((e, i) => (
              <Reason key={e.id} e={e} i={i} tr={tr} me={me} />
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
