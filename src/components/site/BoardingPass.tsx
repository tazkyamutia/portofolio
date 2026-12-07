/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useRef, useState } from "react";
import { MARK_PATHS } from "./LogoMark";

/*
  Boarding pass yang tergantung di tali lanyard, rute "BDG → Tim kamu".
  - Depan: rute, penumpang, gerbang/kursi/status, garis sobek, dan potongan tiket dengan QR asli
    (mengarah ke LinkedIn atau email) untuk perekrut.
  - Belakang: rencana perjalanan (cara kerja) dan foto off duty bergaya polaroid.
  Interaksi sama seperti kartu sebelumnya: berayun, miring 3D mengikuti kursor, kilau, klik untuk membalik.
*/

export type PassLabels = {
  title: string;
  flight: string;
  from: string;
  to: string;
  toCode: string;
  passenger: string;
  gate: string;
  seat: string;
  status: string;
  scan: string;
  itinerary: string;
  steps: readonly string[];
  found: string;
  flip: string;
  flipHint: string;
  offDuty: string;
  noPhoto: string;
};

const PAPER = "#fbf3ee";

function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden>
      <g transform="translate(-0.5 -2)" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={MARK_PATHS.t} />
        <path d={MARK_PATHS.m} />
        <circle {...MARK_PATHS.dot} fill="#e4b3b6" stroke="none" />
      </g>
    </svg>
  );
}

function Plane({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5l8 2.5Z" />
    </svg>
  );
}

// Lekukan setengah lingkaran di kedua sisi garis sobek, seperti tiket sungguhan
function Tear() {
  return (
    <div aria-hidden className="relative my-1 h-5">
      <span className="absolute top-1/2 -left-2.5 size-5 -translate-y-1/2 rounded-full bg-[var(--pass-hole)]" />
      <span className="absolute top-1/2 -right-2.5 size-5 -translate-y-1/2 rounded-full bg-[var(--pass-hole)]" />
      <span className="absolute top-1/2 right-4 left-4 border-t-2 border-dashed border-[#3b2629]/20" />
    </div>
  );
}

export default function BoardingPass({
  name,
  major,
  location,
  status,
  photo,
  casual,
  email,
  qr,
  labels,
  interactive = true,
}: {
  name: string;
  major: string;
  location: string;
  status: string;
  photo: string;
  casual: string;
  email: string;
  qr: string;
  labels: PassLabels;
  interactive?: boolean;
}) {
  const card = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const firstName = name.split(/\s+/)[0];
  const city = location.split(",")[0] || labels.from;

  // Versi mini (HP): membalik sendiri berkala sebagai petunjuk ada dua sisi
  useEffect(() => {
    if (interactive) return;
    const id = window.setInterval(() => setFlipped((f) => !f), 4500);
    return () => window.clearInterval(id);
  }, [interactive]);

  const move = (e: React.PointerEvent) => {
    const el = card.current;
    if (!el || !interactive || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - py) * 12}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * 16 * (flipped ? -1 : 1)}deg`);
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
    el.classList.add("is-tilt");
  };
  const reset = () => {
    const el = card.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.classList.remove("is-tilt");
  };
  const flip = () => {
    card.current?.classList.remove("is-tilt");
    setFlipped((f) => !f);
  };

  const face =
    "id-face relative overflow-hidden rounded-[22px] text-[#3b2629] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.08)] [grid-area:1/1]";
  const field = (k: string, v: string) => (
    <div className="min-w-0">
      <p className="font-mono text-[8.5px] tracking-[0.18em] text-[#3b2629]/55 uppercase">{k}</p>
      <p className="mt-0.5 line-clamp-2 text-[12px] leading-tight font-semibold">{v}</p>
    </div>
  );

  return (
    <div className="id-swing relative w-[300px]">
      {/* Tali lanyard dan pengaitnya */}
      <div aria-hidden className="absolute bottom-[calc(100%-14px)] left-1/2 flex -translate-x-1/2 flex-col items-center">
        <div className="id-strap relative h-[60vh] w-7 overflow-hidden">
          <span className="id-strap-text">{`${labels.title} · BDG → ${labels.toCode} · ${labels.title} · BDG → ${labels.toCode} · ${labels.title} · BDG → ${labels.toCode} · `}</span>
        </div>
        <div className="h-4 w-9 rounded-b-md border border-t-0 border-white/25 bg-gradient-to-b from-[#9aa3b5] to-[#5d6577]" />
        <div className="-mt-0.5 h-7 w-3 rounded-full border-2 border-[#8b93a5]" />
      </div>

      <div className="[perspective:1100px]">
        <div
          ref={card}
          role={interactive ? "button" : undefined}
          tabIndex={interactive ? 0 : undefined}
          aria-pressed={interactive ? flipped : undefined}
          aria-label={interactive ? labels.flip : undefined}
          onClick={flip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              flip();
            }
          }}
          onPointerMove={move}
          onPointerLeave={reset}
          className={`id-card pass grid cursor-pointer rounded-[22px] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg ${flipped ? "is-flipped" : ""}`}
        >
          {/* ===== Depan: boarding pass ===== */}
          <div className={`${face} flex flex-col`} style={{ background: PAPER }} aria-hidden={flipped}>
            <span aria-hidden className="absolute top-3 left-1/2 z-10 h-2.5 w-12 -translate-x-1/2 rounded-full bg-[#3b2629]/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]" />
            {/* Pita maskapai */}
            <div className="relative overflow-hidden bg-[linear-gradient(120deg,#3b2629_8%,#5d3d42_55%,#ac4e5c_125%)] px-5 pt-8 pb-3.5 text-[#fbf3ee]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Mark className="size-6" />
                  <span className="font-mono text-[9px] tracking-[0.24em] whitespace-nowrap uppercase opacity-80">{labels.title}</span>
                </span>
                <span className="font-mono text-[9px] tracking-[0.18em] whitespace-nowrap uppercase opacity-70">TM 2026</span>
              </div>
            </div>

            {/* Rute */}
            <div className="px-5 pt-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="font-serif text-[2.6rem] leading-none font-semibold tracking-tight">BDG</p>
                  <p className="mt-1 font-mono text-[9px] tracking-[0.14em] text-[#3b2629]/60 uppercase">{city}</p>
                </div>
                <div className="relative mx-3 mb-4 flex-1">
                  <span className="block border-t border-dashed border-[#3b2629]/30" />
                  <Plane className="pass-plane absolute top-1/2 left-0 size-5 -translate-y-1/2 rotate-90 text-[#ac4e5c]" />
                </div>
                <div className="text-right">
                  <p className="font-serif text-[2.6rem] leading-none font-semibold tracking-tight text-[#ac4e5c]">{labels.toCode}</p>
                  <p className="mt-1 font-mono text-[9px] tracking-[0.14em] text-[#3b2629]/60 uppercase">{labels.to}</p>
                </div>
              </div>
            </div>

            {/* Penumpang + foto */}
            <div className="mt-4 flex items-center gap-3 border-t border-dashed border-[#3b2629]/15 px-5 pt-3.5">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[8.5px] tracking-[0.18em] text-[#3b2629]/55 uppercase">{labels.passenger}</p>
                <p className="mt-0.5 font-serif text-[1.15rem] leading-[1.1] font-semibold">{name}</p>
              </div>
              <div className="size-12 shrink-0 overflow-hidden rounded-full border-2 border-[#e9c8b7] bg-[#e9c8b7]">
                {photo ? (
                  <img src={photo} alt="" className="h-full w-full object-cover object-top" />
                ) : (
                  <span className="grid h-full place-items-center font-serif text-sm text-[#ac4e5c] italic">{initials}</span>
                )}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 px-5">
              {field(labels.gate, major || "—")}
              {field(labels.seat, city)}
              {field(labels.status, status ? status.split(/\s+/)[0] : "—")}
            </div>
            {status ? <p className="mt-2 px-5 text-[10.5px] leading-snug text-[#3b2629]/65">{status}</p> : null}

            <Tear />

            {/* Potongan tiket dengan QR asli */}
            <div className="flex items-center gap-3.5 px-5 pb-4">
              <div className="size-[66px] shrink-0 rounded-lg bg-white p-1.5 shadow-[inset_0_0_0_1px_rgba(59,38,41,0.12)]" dangerouslySetInnerHTML={{ __html: qr }} />
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[9px] tracking-[0.18em] text-[#ac4e5c] uppercase">{labels.scan}</p>
                <p className="mt-1 truncate font-mono text-[10px] text-[#3b2629]/60">LinkedIn · {firstName}</p>
                <div aria-hidden className="mt-2 h-5 w-full bg-[repeating-linear-gradient(90deg,#3b2629_0_2px,transparent_2px_4px,#3b2629_4px_5px,transparent_5px_8px)] opacity-80" />
              </div>
            </div>
            <span aria-hidden className="id-sheen pointer-events-none absolute inset-0" />
          </div>

          {/* ===== Belakang: rencana perjalanan ===== */}
          <div className={`${face} id-back flex flex-col`} style={{ background: PAPER }} aria-hidden={!flipped}>
            <span aria-hidden className="absolute top-3 left-1/2 z-10 h-2.5 w-12 -translate-x-1/2 rounded-full bg-[#3b2629]/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]" />
            <div className="bg-[linear-gradient(120deg,#3b2629_8%,#5d3d42_55%,#ac4e5c_125%)] px-5 pt-8 pb-3.5 text-[#fbf3ee]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] tracking-[0.24em] uppercase opacity-80">{labels.itinerary}</span>
                <Mark className="size-5" />
              </div>
            </div>

            <div className="flex flex-1 flex-col px-5 pt-5 pb-4">
              <div className="flex gap-4">
                {/* Foto off duty bergaya polaroid */}
                <div className="relative -rotate-3 self-start rounded-[5px] bg-white p-1.5 pb-6 shadow-[0_12px_24px_-12px_rgba(0,0,0,0.45)]">
                  <span aria-hidden className="absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 rotate-[4deg] bg-[#ca818a]/50" />
                  <div className="h-[112px] w-[96px] overflow-hidden rounded-[2px] bg-[#e9c8b7]">
                    {casual ? (
                      <img src={casual} alt="" className="h-full w-full object-cover object-top" />
                    ) : (
                      <span className="grid h-full place-items-center px-2 text-center font-mono text-[8px] tracking-[0.12em] text-[#3b2629]/50 uppercase">
                        {labels.noPhoto}
                      </span>
                    )}
                  </div>
                  <p className="absolute inset-x-0 bottom-1 text-center font-serif text-[11px] italic">
                    {firstName}, {labels.offDuty}
                  </p>
                </div>

                {/* Rencana perjalanan = cara kerja */}
                <ol className="relative flex-1 pt-1">
                  <span aria-hidden className="absolute top-2 bottom-2 left-[5px] border-l border-dashed border-[#3b2629]/25" />
                  {labels.steps.map((s, k) => (
                    <li key={s} className="relative flex items-center gap-3 py-2">
                      <span className={`relative z-10 size-[11px] shrink-0 rounded-full border-2 ${k === labels.steps.length - 1 ? "border-[#ac4e5c] bg-[#ac4e5c]" : "border-[#3b2629]/40 bg-[#fbf3ee]"}`} />
                      <span className="font-mono text-[9px] text-[#3b2629]/50">{String(k + 1).padStart(2, "0")}</span>
                      <span className="text-[13px] font-semibold">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-auto pt-4">
                <div className="border-t border-dashed border-[#3b2629]/20 pt-3">
                  <p className="text-[10.5px] leading-snug text-[#3b2629]/60">{labels.found}</p>
                  {email ? <p className="mt-0.5 truncate font-mono text-[11px] font-medium">{email}</p> : null}
                </div>
              </div>
            </div>
            <span aria-hidden className="id-sheen pointer-events-none absolute inset-0" />
          </div>
        </div>
      </div>

      {interactive ? (
        <p aria-hidden className="mt-5 text-center font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
          ↻ {labels.flipHint}
        </p>
      ) : null}
    </div>
  );
}

