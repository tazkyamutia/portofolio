"use client";
import { Fragment, useEffect, useRef, useState, type RefObject } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { FocusArea } from "@prisma/client";
import type { Dict } from "@/lib/i18n";
import { useReducedSafe } from "./useReducedSafe";

/* Ilustrasi kecil per bidang: alur proses, ERD, jendela browser, wireframe. */
function Visual({ kind }: { kind: number }) {
  const stroke = "var(--ink)";
  const accent = "var(--accent)";
  const common = { fill: "none", stroke, strokeWidth: 1.5 } as const;
  return (
    <svg viewBox="0 0 240 180" className="h-full w-full" aria-hidden>
      {kind === 0 ? (
        <g>
          <circle cx="30" cy="90" r="12" {...common} />
          <path d="M42 90H70" {...common} />
          <rect x="70" y="70" width="52" height="40" rx="8" {...common} />
          <path d="M122 90H146" {...common} />
          <path d="M162 70L182 90L162 110L142 90Z" fill={accent} opacity="0.9" />
          <path d="M182 90H200M162 110V140H200" {...common} />
          <rect x="200" y="76" width="30" height="28" rx="6" {...common} />
          <rect x="200" y="126" width="30" height="28" rx="6" {...common} />
        </g>
      ) : kind === 1 ? (
        <g>
          {[
            [16, 24],
            [140, 24],
            [78, 108],
          ].map(([x, y], i) => (
            <g key={i}>
              <rect x={x} y={y} width="84" height="56" rx="6" {...common} />
              <rect x={x} y={y} width="84" height="16" rx="6" fill={i === 2 ? accent : stroke} />
              <path d={`M${x + 10} ${y + 30}H${x + 60}M${x + 10} ${y + 42}H${x + 48}`} {...common} strokeWidth="1" />
            </g>
          ))}
          <path d="M100 52H140M58 80V136H78M182 80V136H162" {...common} strokeDasharray="4 3" />
        </g>
      ) : kind === 2 ? (
        <g>
          <rect x="14" y="18" width="212" height="144" rx="10" {...common} />
          <path d="M14 42H226" {...common} />
          <circle cx="30" cy="30" r="3" fill={stroke} />
          <circle cx="42" cy="30" r="3" fill={stroke} />
          <rect x="30" y="58" width="96" height="14" rx="3" fill={accent} />
          <path d="M30 86H150M30 98H130" {...common} strokeWidth="1" />
          <rect x="30" y="114" width="56" height="34" rx="5" {...common} />
          <rect x="94" y="114" width="56" height="34" rx="5" {...common} />
          <rect x="160" y="58" width="50" height="90" rx="5" {...common} />
        </g>
      ) : (
        <g>
          <rect x="80" y="10" width="80" height="160" rx="14" {...common} />
          <rect x="92" y="30" width="56" height="34" rx="4" fill={accent} opacity="0.9" />
          <path d="M92 76H148M92 86H132" {...common} strokeWidth="1" />
          <rect x="92" y="100" width="56" height="12" rx="6" {...common} />
          <rect x="92" y="120" width="56" height="12" rx="6" {...common} />
          <rect x="92" y="144" width="56" height="14" rx="7" fill={stroke} />
          <path d="M40 60L70 70M200 120L170 110" {...common} strokeDasharray="3 3" />
          <circle cx="36" cy="58" r="6" {...common} />
          <circle cx="204" cy="122" r="6" {...common} />
        </g>
      )}
    </svg>
  );
}

/*
  Kartu fokus: menempel (sticky) di kanan. Saat kartu berikutnya naik,
  kartu ini mengecil, memudar, dan sedikit kabur, seperti tumpukan kartu yang tersibak.
*/
function Card({
  it,
  i,
  total,
  next,
  reduce,
  outputs,
  outputsLabel,
}: {
  it: FocusArea;
  i: number;
  total: number;
  next: RefObject<HTMLDivElement | null>;
  reduce: boolean;
  outputs: readonly string[];
  outputsLabel: string;
}) {
  const self = useRef<HTMLDivElement>(null);
  const last = i === total - 1;
  const { scrollYProgress } = useScroll({ target: last ? self : next, offset: ["end 90%", "end 25%"] });
  const off = last || reduce;
  const scale = useTransform(scrollYProgress, [0, 1], off ? [1, 1] : [1, 0.78]);
  const opacity = useTransform(scrollYProgress, [0, 1], off ? [1, 1] : [1, 0]);
  const blur = useTransform(scrollYProgress, [0, 1], off ? ["blur(0px)", "blur(0px)"] : ["blur(0px)", "blur(8px)"]);

  return (
    <motion.article
      ref={self}
      style={{ scale, opacity, filter: blur, top: `calc(var(--stick) + ${i * 18}px)` }}
      className="sticky origin-top-left rounded-2xl border border-bg/10 bg-ink p-6 shadow-[0_-18px_40px_-24px_rgba(0,0,0,0.6)] [--stick:6rem] md:p-8 md:[--stick:7rem]"
    >
      <div className="flex items-baseline justify-between gap-4 border-b border-bg/15 pb-4">
        <h3 className="font-serif text-[clamp(1.6rem,3vw,2.4rem)] leading-none italic">{it.title}</h3>
        <span className="font-mono text-xs text-accent">
          {String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <p className="max-w-sm leading-relaxed text-bg/70">{it.description}</p>
          {outputs.length ? (
            <div className="mt-5">
              <p className="mb-2 font-mono text-[11px] tracking-[0.16em] text-bg/45 uppercase">{outputsLabel}</p>
              <ul className="flex flex-wrap gap-1.5">
                {outputs.map((o) => (
                  <li key={o} className="rounded-full border border-bg/15 px-3 py-1 text-xs text-bg/80">
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <div className="h-[130px] w-[175px] -rotate-3 rounded-xl bg-bg p-3 text-ink shadow-[0_24px_50px_-20px_rgba(0,0,0,0.55)] md:h-[150px] md:w-[200px]">
          <Visual kind={i % 4} />
        </div>
      </div>
    </motion.article>
  );
}

/*
  Tumpukan kartu di HP: ketuk (atau geser) kartu teratas, kartu itu terlempar ke samping
  lalu terselip ke paling belakang, dan kartu berikutnya naik ke depan.
  Petunjuk "ketuk": cincin rose berdenyut, ikon jari yang mengetuk, kartu sedikit terangkat
  saat pertama terlihat, dan teks petunjuk di bawah. Cincin dan ketukan berhenti setelah dipakai.
*/
function MobileDeck({ items, tr }: { items: FocusArea[]; tr: Dict["focus"] }) {
  const root = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const [order, setOrder] = useState(() => items.map((_, i) => i));
  const [leaving, setLeaving] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const [inView, setInView] = useState(false);
  const n = items.length;
  const top = order[0];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setInView(true);
        io.disconnect();
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const next = () => {
    if (leaving !== null || n < 2) return;
    setUsed(true);
    setLeaving(top);
    // Setelah terlempar ke samping, kartu pindah ke urutan paling belakang
    window.setTimeout(() => {
      setOrder((o) => [...o.slice(1), o[0]]);
      setLeaving(null);
    }, 340);
  };
  const bringToFront = (i: number) => {
    if (leaving !== null || i === top) return;
    setUsed(true);
    setOrder((o) => {
      const k = o.indexOf(i);
      return [...o.slice(k), ...o.slice(0, k)];
    });
  };

  return (
    <div ref={root} className={`deck md:hidden ${inView ? "is-in" : ""} ${used ? "is-used" : ""}`}>
      <div
        role="button"
        tabIndex={0}
        aria-label={`${tr.nextCard}: ${items[order[1] ?? top]?.title ?? ""}`}
        onClick={next}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            next();
          }
        }}
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          // Geser ke kiri/kanan juga memindahkan kartu
          if (startX.current !== null && Math.abs(e.clientX - startX.current) > 40) next();
          startX.current = null;
        }}
        className="deck-stack relative grid cursor-pointer pb-[46px] outline-none select-none [touch-action:pan-y] focus-visible:[&_.deck-card.is-on]:ring-2 focus-visible:[&_.deck-card.is-on]:ring-accent"
      >
        {items.map((it, i) => {
          const p = order.indexOf(i);
          const out = leaving === i;
          const on = p === 0 && !out;
          const outputs = tr.outputs[it.title] ?? [];
          return (
            <article
              key={it.id}
              aria-hidden={!on}
              className={`deck-card relative flex flex-col rounded-2xl border border-bg/10 bg-ink p-5 [grid-area:1/1] ${on ? "is-on" : ""} ${out ? "is-out" : ""}`}
              style={{
                zIndex: out ? n + 1 : n - p,
                ["--p" as string]: out ? 0 : Math.min(p, 3),
                ["--i" as string]: p,
              }}
            >
              <div className="flex items-baseline justify-between gap-3 border-b border-bg/15 pb-3">
                <h3 className="font-serif text-[1.65rem] leading-none italic">{it.title}</h3>
                <span className="font-mono text-xs text-accent">
                  {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                </span>
              </div>
              <div className="deck-visual mt-4 h-[104px] w-[140px] -rotate-3 self-end rounded-xl bg-bg p-2.5 text-ink">
                {/* key berganti saat kartu naik ke depan supaya gambar tergambar ulang */}
                <div key={on ? "on" : "off"} className={`h-full w-full ${on && inView ? "draw" : ""}`}>
                  <Visual kind={i % 4} />
                </div>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-bg/75">{it.description}</p>
              {outputs.length ? (
                <div className="mt-auto pt-4">
                  <p className="mb-2 font-mono text-[11px] tracking-[0.14em] text-bg/50 uppercase">{tr.outputsLabel}</p>
                  <ul key={on ? "on" : "off"} className="flex flex-wrap gap-1.5">
                    {outputs.map((o, k) => (
                      <li
                        key={o}
                        className={`rounded-full border border-bg/15 px-3 py-1 text-xs text-bg/80 ${on && inView ? "chip-pop" : ""}`}
                        style={{ animationDelay: `${200 + k * 70}ms` }}
                      >
                        {o}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Petunjuk ketuk di kartu teratas: cincin berdenyut + ikon jari */}
              {on ? (
                <>
                  <span aria-hidden className="tap-ring pointer-events-none absolute -inset-[5px] rounded-[20px] border-2 border-accent" />
                  <span aria-hidden className="tap-badge pointer-events-none absolute top-[4.4rem] left-5 flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 font-mono text-[11px] tracking-[0.12em] text-accent-ink uppercase">
                    <svg viewBox="0 0 24 24" className="tap-finger size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11" />
                      <path d="M12 10.5V9a1.5 1.5 0 0 1 3 0v2" />
                      <path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.7L4 15a1.6 1.6 0 0 1 2.6-1.8L9 15.5" />
                    </svg>
                    {tr.tap}
                  </span>
                </>
              ) : null}
            </article>
          );
        })}
      </div>

      {/* Petunjuk teks dan penanda kartu; titik bisa diketuk untuk langsung ke kartu itu */}
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="deck-hint flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-bg/60">
          <span aria-hidden className="tap-dot relative inline-block size-2 rounded-full bg-accent" />
          {tr.tapHint}
        </p>
        <div className="flex items-center" aria-hidden>
          {items.map((it, i) => (
            <button key={it.id} type="button" tabIndex={-1} onClick={() => bringToFront(i)} className="grid h-8 w-5 place-items-center">
              <span className={`deck-dot block h-1.5 rounded-full bg-accent ${top === i && leaving === null ? "w-4" : "w-1.5 opacity-35"}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/*
  Section Fokus: naik menutupi hero (tirai). Judul menempel di kiri,
  kartu-kartu bidang fokus menumpuk di kanan mengikuti scroll.
*/
export default function FocusStage({ items, tr }: { items: FocusArea[]; tr: Dict["focus"] }) {
  const reduce = useReducedSafe();
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);

  // Kartu aktif = penanda terakhir yang sudah melewati tengah layar
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.55;
      let a = 0;
      refs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < mid) a = i;
      });
      setActive(a);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length]);

  const go = (i: number) => {
    const el = refs.current[i];
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3;
    window.scrollTo({ top: i === 0 ? el.getBoundingClientRect().top + window.scrollY - 200 : y, behavior: "smooth" });
  };
  const pad = (n: number) => String(n).padStart(2, "0");
  const nextRefs = items.map((_, i) => ({
    get current() {
      return refs.current[i + 1] ?? null;
    },
  })) as RefObject<HTMLDivElement | null>[];

  return (
    <section
      id="fokus"
      className="focus-band relative z-10 -mt-[100svh] rounded-t-[28px] bg-ink pt-20 pb-16 text-bg shadow-[0_-30px_60px_-30px_rgba(0,0,0,0.35)] md:pt-28 md:pb-24"
    >
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-14">
        <div className="md:sticky md:top-28 md:self-start">
          <p className="eyebrow mb-4 !text-bg/60">01 — {tr.label}</p>
          <h2 className="max-w-md font-serif text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[1.05]">
            {tr.titleA} <em className="text-accent">{tr.titleEm}</em>
            {tr.titleB}
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-bg/65">{tr.lead}</p>

          {/* Daftar bidang yang ikut menyala sesuai kartu yang sedang dibaca; bisa diklik untuk melompat */}
          <ol className="mt-8 hidden md:block" aria-label={tr.list}>
            {items.map((it, i) => (
              <li key={it.id}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={active === i ? "step" : undefined}
                  className={`group flex w-full items-center gap-3 py-1.5 text-left font-mono text-xs transition-colors ${
                    active === i ? "text-bg" : "text-bg/45 hover:text-bg/80"
                  }`}
                >
                  <span className="text-accent">{pad(i + 1)}</span>
                  <span
                    aria-hidden
                    className={`h-px bg-accent transition-all duration-500 ${active === i ? "w-8" : "w-2 opacity-40 group-hover:w-4"}`}
                  />
                  <span>{it.title}</span>
                </button>
              </li>
            ))}
          </ol>

          {/* Nomor besar bergaris tepi untuk kartu yang aktif, plus bilah progres */}
          <div aria-hidden className="mt-10 hidden items-end gap-5 md:flex">
            <span key={active} className="focus-num font-serif text-[clamp(6rem,10vw,9rem)] leading-[0.8] italic">
              {pad(active + 1)}
            </span>
            <div className="mb-3 flex-1">
              <p className="mb-2 font-mono text-[11px] tracking-[0.16em] text-bg/45 uppercase">
                {pad(active + 1)} / {pad(items.length)}
              </p>
              <div className="h-px w-full max-w-40 bg-bg/15">
                <div className="h-full bg-accent transition-[width] duration-500" style={{ width: `${((active + 1) / items.length) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* HP: kartu digeser ke samping (scroll-snap), jauh lebih ringkas daripada tumpukan sticky */}
        <MobileDeck items={items} tr={tr} />

        {/* Laptop: penanda (bukan sticky) dipakai untuk mengukur kapan kartu berikutnya naik */}
        <div className="hidden flex-col md:flex">
          {items.map((it, i) => (
            <Fragment key={it.id}>
              <div
                aria-hidden
                className={i ? "h-[30vh] md:h-[22vh]" : ""}
                ref={(el) => {
                  refs.current[i] = el;
                }}
              />
              <Card it={it} i={i} total={items.length} next={nextRefs[i]} reduce={reduce} outputs={tr.outputs[it.title] ?? []} outputsLabel={tr.outputsLabel} />
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
