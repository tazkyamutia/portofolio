/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useRef, useState } from "react";

/*
  Kartu portofolio bergaya scrapbook (lanskap), dijepit penjepit kertas dan tergantung di tali:
  - Depan: judul "PORTOFOLIO" serif tebal, nama tulisan tangan rose, peran, foto berselotip,
    stiker bintang, pola titik, dan alas kotak-kotak (gingham) yang mengintip di belakang.
  - Belakang: kertas bergaris berisi catatan cara kerja, foto off duty, dan QR asli ke LinkedIn.
  Interaksi sama seperti sebelumnya: berayun, miring 3D mengikuti kursor, kilau, klik untuk membalik.
*/

export type ScrapLabels = {
  kicker: string;
  notes: string;
  steps: readonly string[];
  scan: string;
  found: string;
  flip: string;
  flipHint: string;
  offDuty: string;
};

function Star({ className = "", fill = "#e9c46a" }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 1.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 8.7l7.1-.6L12 1.5Z" fill={fill} stroke="#3b2629" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

// Bunga rajut kecil: lima kelopak biru pastel dengan putik krem
function Flower({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="12" cy="6.2" rx="4.1" ry="5.2" transform={`rotate(${a} 12 12)`} fill="#a9c1d6" stroke="#7f9bb3" strokeWidth="0.8" />
      ))}
      <circle cx="12" cy="12" r="3.4" fill="#f3dfa8" stroke="#d9b96a" strokeWidth="0.8" />
      <circle cx="11" cy="11" r="0.9" fill="#fff8e0" />
    </svg>
  );
}

function Tape({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`absolute h-5 w-14 bg-[repeating-linear-gradient(45deg,rgba(202,129,138,0.55)_0_6px,rgba(228,179,182,0.55)_6px_12px)] shadow-[0_2px_4px_-2px_rgba(0,0,0,0.3)] ${className}`} />;
}

export default function ScrapCard({
  name,
  role,
  photo,
  casual,
  email,
  qr,
  labels,
  interactive = true,
}: {
  name: string;
  role: string;
  photo: string;
  casual: string;
  email: string;
  qr: string;
  labels: ScrapLabels;
  interactive?: boolean;
}) {
  const card = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const words = name.trim().split(/\s+/);
  const scriptName = words.slice(0, 2).join(" ");
  const lastName = words.slice(2).join(" ");
  const firstName = words[0];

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
    el.style.setProperty("--ry", `${(px - 0.5) * 14 * (flipped ? -1 : 1)}deg`);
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
    "id-face relative overflow-hidden rounded-[14px] bg-[#f6e6e1] text-[#3b2629] shadow-[0_34px_70px_-30px_rgba(0,0,0,0.85),0_0_0_1px_rgba(59,38,41,0.12)] [grid-area:1/1]";

  return (
    <div className="id-swing relative w-[380px]">
      {/* Tali dan penjepit kertas */}
      <div aria-hidden className="absolute bottom-[calc(100%-18px)] left-1/2 z-20 flex -translate-x-1/2 flex-col items-center">
        {/* Tali makrame pastel: simpul spiral berganti warna, bunga rajut, dan lilitan di ujung */}
        <div className="macrame relative h-[60vh] w-[18px]">
          <Flower className="absolute bottom-[90px] left-1/2 size-[28px] -translate-x-1/2 rotate-12" />
          <Flower className="absolute bottom-[60px] left-1/2 size-[24px] -translate-x-1/2 -rotate-12" />
          <span className="macrame-wrap absolute bottom-[30px] left-1/2 h-[28px] w-[21px] -translate-x-1/2 rounded-[5px]" />
          <span className="macrame-wrap absolute bottom-0 left-1/2 h-[14px] w-[15px] -translate-x-1/2 rounded-b-[6px] rounded-t-[3px]" />
        </div>
        <svg viewBox="0 0 44 40" className="-mt-1 h-10 w-11" aria-hidden>
          <path d="M14 14C14 6 30 6 30 14" fill="none" stroke="#8b93a5" strokeWidth="2.5" />
          <path d="M10 16C10 4 34 4 34 16" fill="none" stroke="#9aa3b5" strokeWidth="2" opacity="0.8" />
          <path d="M6 17h32l-4 21H10L6 17Z" fill="#c9ced8" />
          <path d="M6 17h32l-1.2 5H7.2L6 17Z" fill="#eef0f4" /><path d="M10 38h24" stroke="#8b93a5" strokeWidth="1" />
        </svg>
      </div>

      {/* Alas kotak-kotak yang mengintip di belakang kartu */}
      <span
        aria-hidden
        className="absolute -inset-x-3 -top-3 -bottom-4 -z-0 -rotate-3 rounded-[16px] bg-[#5d3d42] bg-[linear-gradient(90deg,rgba(233,200,183,0.12)_50%,transparent_50%),linear-gradient(rgba(233,200,183,0.12)_50%,transparent_50%)] bg-[length:18px_18px] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.8)]"
      />

      <div className="relative [perspective:1200px]">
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
          className={`id-card grid cursor-pointer rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg ${flipped ? "is-flipped" : ""}`}
        >
          {/* ===== Depan ===== */}
          <div className={`${face} h-[244px]`} aria-hidden={flipped}>
            {/* Pola titik halus di latar */}
            <span aria-hidden className="absolute right-0 bottom-0 h-24 w-32 bg-[radial-gradient(#3b2629_1px,transparent_1.2px)] bg-[length:9px_9px] opacity-25" />
            <div className="relative grid h-full grid-cols-[minmax(0,1fr)_120px] gap-4 p-5 pt-6">
              <div className="flex flex-col">
                <p className="font-serif text-[2.4rem] leading-[0.82] font-bold tracking-[-0.01em] uppercase">
                  {labels.kicker}
                </p>
                <p className="scrap-name mt-1 font-[family-name:var(--font-script)] text-[2.45rem] leading-[0.85] font-bold text-[#ac4e5c]">
                  {scriptName}
                </p>
                {lastName ? <p className="font-[family-name:var(--font-script)] text-[1.35rem] leading-none text-[#ac4e5c]/80">{lastName}</p> : null}
                <p className="mt-auto max-w-[11rem] font-mono text-[8.5px] leading-snug tracking-[0.16em] text-[#3b2629]/70 uppercase">{role}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <Star className="scrap-star size-5" />
                  <Star className="scrap-star size-3.5" fill="#e4b3b6" />
                  <span className="ml-1 font-mono text-[8px] tracking-[0.2em] text-[#3b2629]/50">2026</span>
                </div>
              </div>

              {/* Foto berselotip */}
              <div className="relative self-center">
                <div className="relative rotate-[3deg] bg-white p-1.5 shadow-[0_12px_24px_-12px_rgba(0,0,0,0.5)]">
                  <Tape className="-top-2.5 left-1/2 -translate-x-1/2 rotate-[-4deg]" />
                  <div className="aspect-[4/5] overflow-hidden bg-[#e9c8b7]">
                    {photo ? <img src={photo} alt="" className="h-full w-full object-cover object-top" /> : null}
                  </div>
                </div>
                <Star className="scrap-star absolute -top-3 -right-2 size-6" />
                <Star className="scrap-star absolute -bottom-2 -left-3 size-4" fill="#e4b3b6" />
              </div>
            </div>
            <span aria-hidden className="id-sheen pointer-events-none absolute inset-0" />
          </div>

          {/* ===== Belakang: kertas bergaris ===== */}
          <div
            className={`${face} id-back h-[244px] bg-[repeating-linear-gradient(transparent_0_21px,rgba(59,38,41,0.12)_21px_22px)] bg-[#fbf3ee]`}
            aria-hidden={!flipped}
          >
            <span aria-hidden className="absolute top-0 bottom-0 left-9 w-px bg-[#ca818a]/50" />
            <div className="relative grid h-full grid-cols-[1fr_auto] gap-3 py-4 pr-5 pl-12">
              <div className="flex min-w-0 flex-col">
                <p className="font-[family-name:var(--font-script)] text-[1.6rem] leading-none font-bold text-[#ac4e5c]">{labels.notes}</p>
                {/* Sisi belakang khusus kontak; langkah kerja sudah dijelaskan di bagian Fokus */}
                <p className="mt-4 font-mono text-[8.5px] tracking-[0.14em] text-[#3b2629]/55 uppercase">{labels.found}</p>
                {email ? <p className="mt-0.5 truncate font-[family-name:var(--font-script)] text-[1.2rem] leading-tight font-bold">{email}</p> : null}
                <svg viewBox="0 0 160 14" className="mt-1 h-3 w-40 text-[#ac4e5c]" aria-hidden>
                  <path d="M2 9C30 3 60 3 90 7C115 10 138 11 158 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <div className="mt-auto flex items-center gap-1.5">
                  <Star className="scrap-star size-4" />
                  <p className="font-mono text-[8.5px] tracking-[0.16em] text-[#3b2629]/60 uppercase">Bandung · Indonesia</p>
                </div>
              </div>
              <div className="flex flex-col items-center justify-between">
                <div className="relative -rotate-3 bg-white p-1 pb-4 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.45)]">
                  <Tape className="-top-2 left-1/2 w-10 -translate-x-1/2 rotate-[5deg]" />
                  <div className="h-[86px] w-[72px] overflow-hidden bg-[#e9c8b7]">
                    {casual ? <img src={casual} alt="" className="h-full w-full object-cover object-top" /> : null}
                  </div>
                  <p className="absolute inset-x-0 bottom-0.5 text-center font-[family-name:var(--font-script)] text-[0.8rem] leading-none">
                    {firstName}, {labels.offDuty}
                  </p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="size-[58px] rounded-md bg-white p-1 [&_svg]:block [&_svg]:h-full [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
                  <p className="font-mono text-[7.5px] tracking-[0.12em] text-[#ac4e5c] uppercase">{labels.scan}</p>
                </div>
              </div>
            </div>
            <span aria-hidden className="id-sheen pointer-events-none absolute inset-0" />
          </div>
        </div>
      </div>

      {interactive ? (
        <p aria-hidden className="mt-6 text-center font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
          ↻ {labels.flipHint}
        </p>
      ) : null}
    </div>
  );
}
