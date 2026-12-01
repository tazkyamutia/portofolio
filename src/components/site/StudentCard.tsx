/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useRef, useState } from "react";
import { MARK_PATHS } from "./LogoMark";

/*
  Kartu mahasiswa yang tergantung di tali lanyard, dua sisi:
  - Depan: foto formal dan data studi.
  - Belakang: foto non formal bergaya polaroid.
  Klik/tap (atau Enter/Spasi) untuk membalik. Di laptop kartu juga miring 3D mengikuti kursor
  dengan kilau hologram. Versi mini di HP membalik sendiri secara berkala.
  Semua isi dari profil di CMS; tidak ada nomor induk karangan.
*/

// Barcode dekoratif yang selalu sama untuk nama yang sama (aman untuk render server)
function bars(seed: string) {
  let h = 2166136261;
  const out: number[] = [];
  for (let i = 0; i < 46; i++) {
    h ^= seed.charCodeAt(i % seed.length) + i;
    h = Math.imul(h, 16777619) >>> 0;
    out.push(1 + (h % 3));
  }
  return out;
}

export type CardLabels = {
  title: string;
  major: string;
  based: string;
  status: string;
  active: string;
  back: string;
  backCaption: string;
  found: string;
  flip: string;
  flipHint: string;
  noPhoto: string;
};

function Barcode({ seed }: { seed: string }) {
  let x = 0;
  return (
    <svg aria-hidden viewBox="0 0 140 28" className="h-7 w-[150px]" preserveAspectRatio="none">
      {bars(seed).map((w, i) => {
        const r = <rect key={i} x={x} y="0" width={w * 0.9} height="28" fill="#3b2629" opacity={i % 7 === 0 ? 0.35 : 0.9} />;
        x += w * 0.9 + 1.1;
        return r;
      })}
    </svg>
  );
}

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

const face =
  "id-face relative overflow-hidden rounded-[22px] bg-[#fbf3ee] text-[#3b2629] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.08)] [grid-area:1/1]";
const hole = (
  <span aria-hidden className="absolute top-3 left-1/2 z-10 h-2.5 w-12 -translate-x-1/2 rounded-full bg-[#3b2629]/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]" />
);
const band = "relative overflow-hidden bg-[linear-gradient(120deg,#3b2629_8%,#5d3d42_55%,#ac4e5c_125%)] px-5 pt-8 pb-4 text-[#fbf3ee]";

export default function StudentCard({
  name,
  major,
  university,
  location,
  status,
  photo,
  casual,
  email,
  labels,
  interactive = true,
}: {
  name: string;
  major: string;
  university: string;
  location: string;
  status: string;
  photo: string;
  casual: string;
  email: string;
  labels: CardLabels;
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

  // Versi mini (HP): membalik sendiri tiap beberapa detik sebagai petunjuk ada dua sisi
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
    el.style.setProperty("--rx", `${(0.5 - py) * 14}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * 18 * (flipped ? -1 : 1)}deg`);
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
    const el = card.current;
    // Lepas mode miring dulu supaya putarannya mulus
    el?.classList.remove("is-tilt");
    setFlipped((f) => !f);
  };

  const rows = [
    [labels.major, [major, university].filter(Boolean).join(", ")],
    [labels.based, location],
    [labels.status, status],
  ].filter(([, v]) => v);

  return (
    <div className="id-swing relative w-[300px]">
      {/* Tali lanyard dan pengaitnya */}
      <div aria-hidden className="absolute bottom-[calc(100%-14px)] left-1/2 flex -translate-x-1/2 flex-col items-center">
        <div className="id-strap relative h-[60vh] w-7 overflow-hidden">
          <span className="id-strap-text">{`${name} · ${major} · ${name} · ${major} · ${name} · ${major} · `}</span>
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
          className={`id-card grid cursor-pointer rounded-[22px] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg ${flipped ? "is-flipped" : ""}`}
        >
          {/* ===== Depan: formal ===== */}
          <div className={face} aria-hidden={flipped}>
            {hole}
            <div className={band}>
              <svg aria-hidden viewBox="0 0 200 80" className="absolute -right-6 -bottom-8 w-44 opacity-25">
                {[0, 1, 2, 3, 4].map((k) => (
                  <circle key={k} cx="150" cy="70" r={18 + k * 14} fill="none" stroke="currentColor" strokeWidth="0.8" />
                ))}
              </svg>
              <div className="relative flex items-center justify-between">
                <Mark className="size-8" />
                <div className="text-right">
                  <p className="font-mono text-[9px] tracking-[0.22em] uppercase opacity-70">{labels.title}</p>
                  <p className="mt-0.5 font-serif text-[15px] leading-none italic">{major || "Student"}</p>
                </div>
              </div>
            </div>

            <div className="relative px-5 pt-5 pb-4">
              <div className="flex gap-4">
                <div className="relative">
                  <div className="relative h-[118px] w-[92px] overflow-hidden rounded-xl bg-[#e9c8b7]">
                    {photo ? (
                      <img src={photo} alt="" className="h-full w-full object-cover object-top" />
                    ) : (
                      <span className="grid h-full place-items-center font-serif text-3xl text-[#ac4e5c] italic">{initials}</span>
                    )}
                  </div>
                  <span aria-hidden className="id-holo-sticker absolute -right-2.5 -bottom-2.5 size-9 rounded-full border-2 border-[#fbf3ee]" />
                </div>
                <div className="min-w-0 flex-1 pt-1">
                  <span aria-hidden className="mb-3 block h-6 w-8 rounded-[5px] bg-[linear-gradient(135deg,#e9c46a,#c99a3c)] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)]">
                    <span className="mx-auto mt-[11px] block h-px w-6 bg-black/20" />
                  </span>
                  <p className="font-serif text-[22px] leading-[1.02] font-semibold">{name}</p>
                </div>
              </div>

              <dl className="mt-5 grid gap-2.5 border-t border-dashed border-[#3b2629]/20 pt-4">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[5.25rem_1fr] items-baseline gap-2">
                    <dt className="font-mono text-[9px] tracking-[0.16em] text-[#3b2629]/55 uppercase">{k}</dt>
                    <dd className="text-[12.5px] leading-snug font-medium">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 flex items-end justify-between gap-3">
                <Barcode seed={name} />
                <span className="font-mono text-[9px] tracking-[0.18em] text-[#ac4e5c] uppercase">● {labels.active}</span>
              </div>
            </div>
            <span aria-hidden className="id-sheen pointer-events-none absolute inset-0" />
          </div>

          {/* ===== Belakang: non formal ===== */}
          <div className={`${face} id-back flex flex-col`} aria-hidden={!flipped}>
            {hole}
            <div className={`${band} !pb-3`}>
              <div className="relative flex items-center justify-between">
                <p className="font-mono text-[9px] tracking-[0.22em] uppercase opacity-70">{labels.back}</p>
                <Mark className="size-6" />
              </div>
            </div>

            <div className="relative flex flex-1 flex-col items-center px-5 pt-5 pb-4">
              {/* Polaroid dengan selotip */}
              <div className="relative -rotate-[3deg] rounded-[6px] bg-white p-2 pb-8 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)]">
                <span aria-hidden className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[4deg] bg-[#e4b3b6]/45" />
                <div className="h-[168px] w-[150px] overflow-hidden rounded-[3px] bg-[#e9c8b7]">
                  {casual ? (
                    <img src={casual} alt="" className="h-full w-full object-cover object-top" />
                  ) : (
                    <span className="grid h-full place-items-center px-4 text-center">
                      <span>
                        <span className="block font-serif text-4xl text-[#ac4e5c] italic">{initials}</span>
                        <span className="mt-2 block font-mono text-[8px] tracking-[0.14em] text-[#3b2629]/50 uppercase">{labels.noPhoto}</span>
                      </span>
                    </span>
                  )}
                </div>
                <p className="absolute inset-x-0 bottom-2 text-center font-serif text-[15px] text-[#3b2629] italic">
                  {firstName}, {labels.backCaption}
                </p>
              </div>
              <span aria-hidden className="id-holo-sticker absolute top-4 right-7 size-7 rounded-full border-2 border-[#fbf3ee]" />

              <div className="mt-auto w-full border-t border-dashed border-[#3b2629]/20 pt-3">
                <p className="text-[10.5px] leading-snug text-[#3b2629]/60">{labels.found}</p>
                {email ? <p className="mt-0.5 truncate font-mono text-[11px] font-medium">{email}</p> : null}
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
