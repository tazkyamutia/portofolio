/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type Member = { name: string; role: string; photo: string; ig: string; li: string; web: string };
type Labels = { close: string; prev: string; next: string };

/*
  Profil anggota tim dalam lembar yang naik dari bawah (HP) atau kartu di tengah layar (laptop).
  Latar belakang memudar dan sedikit buram, isi berganti dengan crossfade saat menelusuri anggota.
  Tutup lewat tombol ×, ketuk latar, geser lembar ke bawah, atau tombol Esc.
*/
export default function MemberSheet({
  people,
  index,
  org,
  labels,
  onIndex,
  onClose,
}: {
  people: Member[];
  index: number;
  org: string;
  labels: Labels;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const [closing, setClosing] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const startY = useRef<number | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const n = people.length;
  const p = people[index];
  const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];

  const close = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(onClose, 260);
  };
  const go = (d: number) => onIndex((index + d + n) % n);

  // Saat dibuka: kunci scroll halaman, fokus ke tombol tutup; saat ditutup: kembalikan fokus
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus({ preventScroll: true });
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevOverflow;
      prevFocus?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, closing]);

  // Geser lembar ke bawah untuk menutup (HP)
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    startY.current = e.clientY;
  };
  const onMove = (e: React.PointerEvent) => {
    if (startY.current === null || !sheet.current) return;
    const dy = Math.max(0, e.clientY - startY.current);
    sheet.current.style.transform = `translateY(${dy}px)`;
  };
  const onUp = (e: React.PointerEvent) => {
    if (startY.current === null || !sheet.current) return;
    const dy = e.clientY - startY.current;
    startY.current = null;
    sheet.current.style.transform = "";
    if (dy > 90) close();
  };

  const links = [
    p.ig && { href: p.ig, label: "Instagram", sub: host(p.ig) + p.ig.replace(/^https?:\/\/[^/]+/, "").replace(/\/$/, ""), icon: "ig" },
    p.li && { href: p.li, label: "LinkedIn", sub: "linkedin.com", icon: "li" },
    p.web && { href: p.web, label: org || "Web", sub: host(p.web), icon: "web" },
  ].filter(Boolean) as { href: string; label: string; sub: string; icon: string }[];

  return createPortal(
    <div className={`member-layer fixed inset-0 z-[90] flex items-end justify-center md:items-center ${closing ? "is-closing" : ""}`}>
      <button type="button" aria-label={labels.close} onClick={close} className="member-backdrop absolute inset-0 cursor-default bg-[#1a1012]/55 backdrop-blur-[3px]" />
      <div
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-name"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="member-sheet relative w-full max-w-md overflow-hidden rounded-t-[28px] border border-line bg-surface text-ink shadow-[0_-30px_80px_-30px_rgba(0,0,0,0.8)] md:rounded-[28px]"
      >
        {/* Pegangan geser (HP) */}
        <div className="flex justify-center pt-3 md:hidden" aria-hidden>
          <span className="h-1 w-10 rounded-full bg-line" />
        </div>
        <button
          ref={closeBtn}
          type="button"
          onClick={close}
          aria-label={labels.close}
          className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div key={p.name} className="member-body px-6 pt-4 pb-7 md:pt-8">
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              <img src={p.photo} alt="" className="size-24 rounded-2xl object-cover object-top" />
              <span aria-hidden className="absolute -inset-1.5 -z-0 rounded-[20px] border border-accent/40" />
            </div>
            <div className="min-w-0 pr-8">
              <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                {org} · {String(index + 1).padStart(2, "0")}/{String(n).padStart(2, "0")}
              </p>
              <h3 id="member-name" className="mt-2 font-serif text-[1.65rem] leading-[1.05] font-semibold">
                {p.name}
              </h3>
              <p className="mt-1.5 text-sm text-accent">{p.role}</p>
            </div>
          </div>

          {links.length ? (
            <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line">
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noreferrer" className="group flex min-h-14 items-center gap-3.5 px-4 transition-colors hover:bg-bg/60">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-bg text-ink transition-colors group-hover:bg-accent group-hover:text-accent-ink">
                      {l.icon === "ig" ? (
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                          <rect x="3" y="3" width="18" height="18" rx="5" />
                          <circle cx="12" cy="12" r="4" />
                          <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
                        </svg>
                      ) : l.icon === "li" ? (
                        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
                          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm7 0h3.8v1.6h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4V9.5Z" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                          <circle cx="12" cy="12" r="9" />
                          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
                        </svg>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium">{l.label}</span>
                      <span className="block truncate font-mono text-[11px] text-muted">{l.sub}</span>
                    </span>
                    <span aria-hidden className="text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* Telusuri anggota lain */}
        <div className="flex items-center justify-between border-t border-line px-3 py-2">
          <button type="button" onClick={() => go(-1)} className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted transition-colors hover:text-ink">
            <span aria-hidden>←</span> {labels.prev}
          </button>
          <span className="flex gap-1" aria-hidden>
            {people.map((m, i) => (
              <span key={m.name} className={`h-1 rounded-full transition-all duration-300 ${i === index ? "w-4 bg-accent" : "w-1 bg-line"}`} />
            ))}
          </span>
          <button type="button" onClick={() => go(1)} className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted transition-colors hover:text-ink">
            {labels.next} <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
