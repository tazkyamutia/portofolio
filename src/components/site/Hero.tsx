"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { Profile, Skill } from "@prisma/client";
import type { Dict } from "@/lib/i18n";
import { useReducedSafe } from "./useReducedSafe";
import { Calendar, CityWindow, CocoaMug, RoseVase, Smiley, Star } from "./DeskProps";
import TypedLine from "./TypedLine";
import SkillLogo from "./SkillLogo";
import StartScreen, { START_KEY, START_QUERY } from "./StartScreen";

const ease = [0.2, 0.7, 0.2, 1] as const;

/*
  Satu baris marquee. Isi diulang sampai setengah track lebih lebar dari layar terlebar,
  lalu digandakan; animasi bergeser tepat -50% sehingga sambungannya tak terlihat.
  Durasi dihitung dari panjang isi supaya kecepatan (px/detik) tetap, berapa pun jumlah skill.
*/
function Row({
  items,
  reverse,
  speed,
  charPx,
  className,
  dot,
  logo,
}: {
  items: string[];
  reverse?: boolean;
  speed: number; // perkiraan px per detik
  charPx: number; // perkiraan lebar satu karakter
  className: string;
  dot: string;
  logo?: boolean; // tampilkan logo asli skill di depan namanya
}) {
  // Logo kira-kira selebar tiga huruf; ikut dihitung supaya kecepatan geser tetap sama
  const len = (list: string[]) => list.reduce((n, t) => n + t.length + 4 + (logo ? 3 : 0), 0);
  let filled = items;
  while (items.length && len(filled) * charPx < 2600) filled = [...filled, ...items];
  const loop = [...filled, ...filled];
  const dur = Math.round((len(filled) * charPx) / speed);
  return (
    <div className="overflow-hidden">
      <div className={`marquee-track ${reverse ? "reverse" : ""}`} style={{ ["--dur" as string]: `${dur}s` }}>
        {loop.map((t, i) => (
          <span key={i} className={className}>
            {logo ? <SkillLogo name={t} className="marquee-logo" /> : null}
            {t}
            <span aria-hidden className={`mx-3.5 inline-block shrink-0 rounded-full bg-accent md:mx-5 ${dot}`} />
          </span>
        ))}
      </div>
    </div>
  );
}

/*
  Hero "meja kerja retro": monitor CRT di tengah yang booting lalu menampilkan nama,
  peran, dan tombol; kalender dinding, jendela kota, vas mawar, cangkir cokelat, dan
  kartu portofolio yang tergantung. Marquee keahlian menjadi tepi depan meja.
  Tetap sticky supaya section Proyek naik menutupinya seperti tirai.
*/
/* Nama proyek yang disebut di intro otomatis menjadi tautan ke studi kasusnya */
function linkify(text: string, links: { title: string; slug: string }[]): ReactNode[] {
  const valid = links.filter((l) => l.title && text.includes(l.title));
  if (!valid.length) return [text];
  const escape = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(${valid.map((l) => escape(l.title)).join("|")})`, "g");
  return text.split(re).map((part, i) => {
    const hit = valid.find((l) => l.title === part);
    return hit ? (
      <Link key={i} href={`/proyek/${hit.slug}`} className="link-draw hit-inline font-semibold text-ink">
        {part}
      </Link>
    ) : (
      part
    );
  });
}

export default function Hero({
  p,
  skills,
  tr,
  links = [],
}: {
  p: Profile;
  skills: Skill[];
  tr: Dict["hero"];
  links?: { title: string; slug: string }[];
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedSafe();
  const [paused, setPaused] = useState(false);
  // Layar monitor "booting" dulu (bar memuat terisi), baru isi portofolio muncul
  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState("");
  // Pembuka sekali per sesi (null = belum diputuskan, saat render server):
  // - HP: layar rose penuh (splash) yang menyusut masuk ke monitor
  // - Web: meja tampil biasa, monitor menunggu tombol Mulai (waiting) sebelum memuat isi
  const [splash, setSplash] = useState<boolean | null>(null);
  const [waiting, setWaiting] = useState<boolean | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  // Isi monitor harus muat di layar mana pun (HP pendek, teks diperbesar di pengaturan HP).
  // Kalau tidak muat: dirapatkan dulu (is-tight), masih tidak muat: paragraf intro disembunyikan (is-tighter).
  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const fits = () => {
      const kids = [...el.children] as HTMLElement[];
      if (!kids.length) return true;
      const cs = getComputedStyle(el);
      const avail = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const top = Math.min(...kids.map((k) => k.getBoundingClientRect().top));
      const bottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
      return bottom - top <= avail + 1;
    };
    const fit = () => {
      el.classList.remove("is-tight", "is-tighter");
      if (fits()) return;
      el.classList.add("is-tight");
      if (fits()) return;
      el.classList.add("is-tighter");
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [ready, waiting, p.intro]);
  useEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(START_KEY);
    } catch {}
    // Tautan langsung ke bagian tertentu (mis. /#kontak) tidak ditahan pembuka
    const fresh = !seen && !window.location.hash;
    const phone = window.matchMedia(START_QUERY).matches;
    setSplash(fresh && phone);
    setWaiting(fresh && !phone);
  }, []);
  const begin = () => {
    try {
      sessionStorage.setItem(START_KEY, "1");
    } catch {}
    setWaiting(false);
  };
  // Web: Enter / spasi atau mulai menggulir juga menyalakan monitor, supaya isi tidak tertahan
  useEffect(() => {
    if (!waiting) return;
    const start = () => {
      try {
        sessionStorage.setItem(START_KEY, "1");
      } catch {}
      setWaiting(false);
    };
    const onKey = (e: KeyboardEvent) => {
      // Enter di tombol, tautan, atau kolom isian tetap menjalankan fungsinya sendiri
      if (e.target instanceof Element && e.target.closest("input, textarea, select, button, a")) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        start();
      }
    };
    // Browser bisa mengembalikan posisi scroll lama saat dimuat ulang; mulai dari atas supaya monitor terlihat,
    // dan hanya gulir dari pengunjung sendiri (roda / geser layar) yang ikut memulai, bukan pemulihan otomatis itu
    window.scrollTo(0, 0);
    const onWheel = (e: WheelEvent) => e.deltaY > 20 && start();
    let y0 = 0;
    const onTouchStart = (e: TouchEvent) => (y0 = e.touches[0]?.clientY ?? 0);
    const onTouchMove = (e: TouchEvent) => y0 - (e.touches[0]?.clientY ?? y0) > 40 && start();
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [waiting]);
  // Tanpa pembuka (atau setelah Mulai di web), monitor booting sendiri; di HP isi muncul saat layar rose masuk ke monitor
  useEffect(() => {
    if (splash !== false || waiting !== false) return;
    const id = setTimeout(() => setReady(true), reduce ? 0 : 1700);
    return () => clearTimeout(id);
  }, [splash, waiting, reduce]);
  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const k = (from: number, to: number) => (reduce ? [from, from] : [from, to]);
  const zoom = [0, 0.375];
  const sceneY = useTransform(scrollYProgress, zoom, k(0, -40));
  const fade = useTransform(scrollYProgress, [0, 0.3], k(1, 0));
  const dim = useTransform(scrollYProgress, [0.375, 1], [0, 0.5]);

  const firstName = p.name.trim().split(/\s+/)[0] ?? "";
  const names = skills.map((s) => s.name);
  const badge = ["#e4b3b6", "#d3aa98", "#f2d6d7", "#ac4e5c"];

  return (
    <section ref={ref} id="top" className="relative h-[200svh]">
      {splash !== false ? (
        <StartScreen
          title={tr.desk.title}
          name={p.name}
          badges={firstName.toUpperCase()}
          loading={tr.desk.loading}
          start={tr.desk.start}
          hint={tr.desk.hint}
          reduce={reduce}
          target={screen}
          onReveal={() => setReady(true)}
          onGone={() => setSplash(false)}
        />
      ) : null}
      <div className="dk-room sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div aria-hidden className="h-16 shrink-0" />

        <motion.div className="dk-stage" style={{ y: sceneY }}>
          <div className="dk-scene">
            {/* Meja: permukaan kayu krem yang melebar sampai ke tepi layar */}
            <div aria-hidden className="dk-desk" />

            <div className="dk-pos dk-pos-window">
              <CityWindow />
            </div>
            <div className="dk-pos dk-pos-calendar">
              <Calendar name={firstName.toUpperCase()} months={tr.desk.months} days={tr.desk.days} />
            </div>

            {/* Monitor CRT: layar memuat lalu menampilkan nama, peran, dan tombol */}
            <motion.div
              className="dk-pos dk-pos-monitor"
              initial={{ opacity: 0, y: 30 }}
              // Di belakang layar mulai, monitor langsung diam di posisinya agar layar itu menyusut tepat ke sini
              animate={splash === null ? undefined : { opacity: 1, y: 0 }}
              transition={splash ? { duration: 0 } : { duration: 0.8, ease }}
            >
              <div className="dk-monitor">
                <div className="dk-crt">
                  <div aria-hidden className="dk-badges">
                    {Array.from(firstName.toUpperCase()).map((ch, i) => (
                      <span key={i} style={{ background: badge[i % badge.length], color: i % badge.length === 3 ? "#fdf6f2" : "#3b2629" }}>
                        {ch}
                      </span>
                    ))}
                  </div>
                  <div className="dk-bezel">
                    <div ref={screen} className="dk-screen">
                      <div ref={body} className="dk-screen-body">
                        <p aria-hidden className="dk-title">
                          {tr.desk.title}
                        </p>
                        <h1 className="dk-name">{p.name}</h1>

                        <div className="dk-swap">
                          {waiting ? (
                            /* Web: monitor menunggu; bar memuat baru berjalan setelah Mulai ditekan */
                            <div className="dk-wait">
                              <button type="button" onClick={begin} className="dk-btn dk-btn-main dk-start">
                                <span aria-hidden className="dk-tri" />
                                {tr.desk.start}
                              </button>
                              <p aria-hidden className="dk-wait-hint">
                                {tr.desk.hintDesk}
                              </p>
                            </div>
                          ) : (
                            <div aria-hidden className={`dk-loader ${ready ? "is-done" : ""}`}>
                              <div className="dk-bar">
                                {Array.from({ length: 12 }, (_, i) => (
                                  <span key={i} style={{ animationDelay: reduce ? "0s" : `${0.15 + i * 0.11}s` }} />
                                ))}
                              </div>
                              <p className="dk-loading">{tr.desk.loading}</p>
                            </div>
                          )}

                          <div className={`dk-content ${ready ? "is-ready" : ""}`}>
                            <p className="dk-headline">
                              <span aria-hidden>&gt; </span>
                              {ready ? <TypedLine text={p.headline} delay={250} className="inline-block" /> : <span className="sr-only">{p.headline}</span>}
                            </p>
                            {p.intro ? <p className="dk-intro">{linkify(p.intro, links)}</p> : null}
                            <div className="dk-cta">
                              <a href="#proyek" className="dk-btn dk-btn-main" tabIndex={ready ? undefined : -1}>
                                {tr.seeWork} <span aria-hidden>→</span>
                              </a>
                              <a href="#kontak" className="dk-btn" tabIndex={ready ? undefined : -1}>
                                {tr.sayHello}
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Taskbar ala desktop lawas */}
                      <div aria-hidden className="dk-taskbar">
                        <span className="dk-task">
                          <i className="dk-logo">
                            <b /> <b /> <b /> <b />
                          </i>
                          {tr.desk.start}
                        </span>
                        <span className="dk-task">
                          <svg viewBox="0 0 16 12" className="h-[0.9em] w-auto">
                            <path d="M1 2h5l1.5 1.5H15V11H1Z" fill="#e4b3b6" stroke="#3b2629" strokeWidth="1" />
                          </svg>
                          {tr.desk.folder}
                        </span>
                        <span className="dk-clock">{clock}</span>
                      </div>
                      <span aria-hidden className="dk-scan" />
                    </div>
                  </div>
                  <div aria-hidden className="dk-chin">
                    <Smiley className="dk-smile" fill="#d3aa98" />
                    <span className="dk-led" />
                    <Smiley className="dk-smile" fill="#e4b3b6" />
                  </div>
                  <Star className="dk-star dk-star-1" fill="#ac4e5c" />
                  <Star className="dk-star dk-star-2" fill="#e4b3b6" />
                </div>

                <div aria-hidden className="dk-base">
                  <span className="dk-slot" />
                  <span className="dk-vents">
                    {Array.from({ length: 5 }, (_, i) => (
                      <i key={i} />
                    ))}
                  </span>
                  {/* Stiker label: peran dan bidang, berjajar di bawah slot disket */}
                  <span className="dk-stickers">
                    <span className="dk-sticker dk-sticker-1">{p.role}</span>
                    <span className="dk-sticker dk-sticker-2">{tr.desk.sticker}</span>
                  </span>
                </div>
              </div>

              {/* Catatan tempel: status ketersediaan, ditulis tangan */}
              {p.status ? (
                <p className="dk-note">
                  <span aria-hidden className="dk-note-tape" />
                  <span className="dk-note-dot" aria-hidden />
                  {p.status}
                </p>
              ) : null}
            </motion.div>

            <div aria-hidden className="dk-pos dk-pos-vase">
              <RoseVase />
            </div>
            <div aria-hidden className="dk-pos dk-pos-mug">
              <CocoaMug />
            </div>

          </div>
        </motion.div>

        {/* Marquee keahlian: satu baris nama skill, tenang */}
        {skills.length ? (
          <motion.div
            className={`marquee-band dk-desk-edge relative flex items-center border-t-2 border-[#3b2629] py-1.5 sm:py-3 md:py-4 ${paused ? "is-paused" : ""}`}
            style={{ opacity: fade }}
          >
            <ul className="sr-only" aria-label={tr.skills}>
              {skills.map((s) => (
                <li key={s.id}>
                  {s.category}: {s.name}
                </li>
              ))}
            </ul>
            <div
              aria-hidden
              className="marquee-edit min-w-0 flex-1 [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_90%,transparent)] md:gap-2"
            >
              {/* Satu baris nama skill, kiri → kanan */}
              <Row
                items={names}
                reverse
                speed={34}
                charPx={10}
                dot="size-1 opacity-60"
                logo
                className="inline-flex items-center font-serif font-semibold text-[16px] leading-6 italic text-ink md:text-[17px]"
              />
            </div>
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              aria-pressed={paused}
              aria-label={paused ? tr.play : tr.pause}
              className="group mr-2 grid size-9 shrink-0 place-items-center sm:size-11 md:mr-6"
            >
              <span className="grid size-8 place-items-center rounded-full border border-line text-muted transition-colors group-hover:border-accent group-hover:text-accent group-focus-visible:border-accent">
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
            </button>
          </motion.div>
        ) : null}

        {/* Menggelap saat tirai Proyek menutup */}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-40 bg-black" style={{ opacity: dim }} />
      </div>
    </section>
  );
}
