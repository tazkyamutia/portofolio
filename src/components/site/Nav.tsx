"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import type { Dict, Lang } from "@/lib/i18n";
import LangSwitch from "./LangSwitch";
import LogoMark from "./LogoMark";

const ids = ["proyek", "pengalaman", "tentang", "kontak"] as const;

/* Jam lokal Bandung (WIB) dengan titik hijau berdenyut; baru dirender setelah mount supaya tidak bentrok dengan HTML server */
function LocalTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" });
    const tick = () => setT(fmt.format(new Date()).replace(".", ":"));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="hidden items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-muted uppercase lg:inline-flex">
      <span className="live-dot" aria-hidden />
      <span>
        Bandung <span className="text-ink tabular-nums">{t || "--:--"}</span> WIB
      </span>
    </span>
  );
}

export default function Nav({
  name,
  cvUrl,
  home = true,
  lang,
  tr,
}: {
  name: string;
  cvUrl?: string;
  home?: boolean;
  lang: Lang;
  tr: Dict["nav"];
}) {
  const [active, setActive] = useState("");
  const locked = useRef(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pill, setPill] = useState({ x: 0, w: 0, on: false });
  const links = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  const labels: Record<(typeof ids)[number], string> = {
    proyek: tr.work,
    pengalaman: tr.experience,
    tentang: tr.about,
    kontak: tr.contact,
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!home) return () => window.removeEventListener("scroll", onScroll);
    const io = new IntersectionObserver(
      // Selama scroll otomatis dari klik menu, sorotan tidak "melompat-lompat" melewati tiap bagian
      (entries) => entries.forEach((e) => e.isIntersecting && !locked.current && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    // Hero dan Fokus tidak punya tautan menu: dipantau juga supaya sorotan padam di sana,
    // bukan tertinggal di bagian sebelumnya
    [...ids, "top", "fokus"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [home]);

  // Sorotan rose yang meluncur ke tautan yang disorot, lalu kembali ke bagian yang sedang dibaca
  const moveTo = useCallback((el: HTMLElement | null) => {
    if (!el) return setPill((p) => ({ ...p, on: false }));
    setPill({ x: el.offsetLeft, w: el.offsetWidth, on: true });
  }, []);
  const backToActive = useCallback(() => {
    moveTo(active ? links.current?.querySelector<HTMLElement>(`[data-id="${active}"]`) ?? null : null);
  }, [active, moveTo]);
  useEffect(backToActive, [backToActive]);
  // Ukur ulang saat lebar tautan berubah (ganti bahasa ID/EN, font selesai dimuat, ukuran layar)
  useEffect(() => {
    const el = links.current;
    if (!el) return;
    const ro = new ResizeObserver(() => backToActive());
    el.querySelectorAll("a").forEach((a) => ro.observe(a));
    return () => ro.disconnect();
  }, [backToActive, lang]);

  // Kunci scroll halaman saat menu HP terbuka
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const href = (id: string) => (home ? `#${id}` : `/#${id}`);

  /*
    Klik menu: sorotan langsung meluncur ke tujuan, lalu halaman bergulir mulus ke bagian itu.
    Memakai Lenis bila aktif; bila tidak (mis. mode kurangi animasi), pakai gulir manual yang lembut.
  */
  const go = (e: React.MouseEvent | null, id: string) => {
    if (!home) return;
    const el = document.getElementById(id);
    if (!el) return;
    e?.preventDefault();
    setOpen(false);
    setActive(id);
    locked.current = true;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 72);
    const dist = Math.abs(top - window.scrollY);
    const dur = Math.min(1400, Math.max(700, dist * 0.35));
    const done = () => {
      locked.current = false;
      history.replaceState(null, "", `#${id}`);
    };
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number, o: object) => void } }).__lenis;
    if (lenis) {
      lenis.scrollTo(top, { duration: dur / 1000, easing: (t: number) => 1 - Math.pow(1 - t, 4), onComplete: done });
      return;
    }
    const from = window.scrollY;
    const t0 = performance.now();
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      window.scrollTo({ top: from + (top - from) * ease(k), behavior: "instant" as ScrollBehavior });
      if (k < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  };
  const shortName = name.split(" ").slice(0, 2).join(" ");
  const floating = scrolled && !open;

  return (
    <header className="header-in fixed inset-x-0 top-0 z-50">
      <div
        className={`header-shell relative mx-auto flex items-center justify-between gap-4 transition-[max-width,margin,padding,border-radius,background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${
          floating
            ? "mt-3 h-14 max-w-[min(1120px,calc(100%-1.5rem))] rounded-full border border-line bg-bg/70 px-3 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.7)] backdrop-blur-md md:px-4"
            : `h-16 max-w-[1200px] border border-transparent px-5 md:px-10 ${open ? "bg-bg" : ""}`
        }`}
      >
        <Link href="/" className="group -m-1 flex min-h-11 items-center gap-3 p-1" aria-label={`${shortName}, ${tr.home}`}>
          <LogoMark
            className={`logo-mark text-ink transition-all duration-500 group-hover:text-accent ${floating ? "size-8" : "size-9"}`}
          />
        </Link>

        <LocalTime />

        <nav className="hidden items-center gap-3 md:flex" aria-label="Utama">
          <div ref={links} className="relative flex items-center" onMouseLeave={backToActive}>
            <span
              aria-hidden
              className="nav-pill absolute top-1/2 left-0 h-9 rounded-full bg-accent/15 ring-1 ring-accent/35"
              style={{ width: pill.w, transform: `translate(${pill.x}px, -50%)`, opacity: pill.on ? 1 : 0 }}
            />
            {ids.map((id, i) => (
              <a
                key={id}
                data-id={id}
                href={href(id)}
                onClick={(e) => go(e, id)}
                onMouseEnter={(e) => moveTo(e.currentTarget)}
                onFocus={(e) => moveTo(e.currentTarget)}
                onBlur={backToActive}
                className={`nav-link relative flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm transition-colors ${
                  active === id ? "text-ink" : "text-muted hover:text-ink"
                }`}
                aria-current={active === id ? "true" : undefined}
              >
                <span aria-hidden className={`font-mono text-[11px] transition-colors ${active === id ? "text-accent" : "text-muted/70"}`}>
                  0{i + 1}
                </span>
                <span className="nav-roll" data-text={labels[id]}>
                  <span>{labels[id]}</span>
                </span>
              </a>
            ))}
          </div>
          <LangSwitch lang={lang} label={tr.language} />
          {cvUrl ? (
            <a href={cvUrl} target="_blank" rel="noreferrer" className="btn btn-primary !min-h-10 !text-sm">
              {tr.cv}
            </a>
          ) : null}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <LangSwitch lang={lang} label={tr.language} />
          <button
            className="grid size-11 place-items-center rounded-full"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? tr.closeMenu : tr.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-px w-5 bg-ink transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute right-0 h-px bg-ink transition-all duration-300 ${open ? "top-1.5 w-5 -rotate-45" : "top-3 w-3"}`} />
            </span>
          </button>
        </div>

        {/* Garis progres baca di tepi bawah header */}
        <span aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden ${floating ? "inset-x-6" : ""}`}>
          <motion.span className="block h-full origin-left bg-accent" style={{ scaleX: progress }} />
        </span>
      </div>

      {open ? (
        <nav id="mobile-menu" className="flex h-[calc(100dvh-4rem)] flex-col bg-bg md:hidden" aria-label="Menu">
          <div className="wrap flex flex-1 flex-col gap-1 pt-6">
            {ids.map((id, i) => (
              <a
                key={id}
                href={href(id)}
                onClick={(e) => {
                  if (!home) return;
                  e.preventDefault();
                  setOpen(false);
                  // Tunggu menu tertutup (kunci scroll dilepas) sebelum bergulir
                  window.setTimeout(() => go(null, id), 80);
                }}
                className="menu-item group flex items-baseline gap-4 border-b border-line py-4"
                style={{ animationDelay: `${80 + i * 60}ms` }}
              >
                <span className="font-mono text-xs text-accent">0{i + 1}</span>
                <span className="font-serif font-semibold text-3xl transition-transform duration-300 group-active:translate-x-1">{labels[id]}</span>
              </a>
            ))}
            {cvUrl ? (
              <a
                href={cvUrl}
                target="_blank"
                rel="noreferrer"
                className="menu-item btn btn-primary mt-6 justify-center"
                style={{ animationDelay: `${80 + ids.length * 60}ms` }}
              >
                {tr.cv}
              </a>
            ) : null}
            <p className="menu-item mt-auto flex items-center gap-2 pb-8 font-mono text-[11px] tracking-[0.14em] text-muted uppercase" style={{ animationDelay: "420ms" }}>
              <span className="live-dot" aria-hidden /> Bandung, Indonesia
            </p>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
