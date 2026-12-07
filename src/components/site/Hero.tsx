"use client";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion, useScroll, useTransform } from "motion/react";
import type { Profile, Skill } from "@prisma/client";
import type { Dict } from "@/lib/i18n";
import { useReducedSafe } from "./useReducedSafe";
import ScrapCard from "./ScrapCard";
import ArtBackdrop from "./ArtBackdrop";
import TypedLine from "./TypedLine";

const ease = [0.2, 0.7, 0.2, 1] as const;

/* Nama dipecah per huruf: tiap huruf terangkat dan miring sedikit saat disorot */
function Letters({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) =>
        ch === " " ? (
          <span key={i}> </span>
        ) : (
          <span key={i} className="name-ch">
            {ch}
          </span>
        )
      )}
    </>
  );
}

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
}: {
  items: string[];
  reverse?: boolean;
  speed: number; // perkiraan px per detik
  charPx: number; // perkiraan lebar satu karakter
  className: string;
  dot: string;
}) {
  const len = (list: string[]) => list.reduce((n, t) => n + t.length + 4, 0);
  let filled = items;
  while (items.length && len(filled) * charPx < 2600) filled = [...filled, ...items];
  const loop = [...filled, ...filled];
  const dur = Math.round((len(filled) * charPx) / speed);
  return (
    <div className="overflow-hidden">
      <div className={`marquee-track ${reverse ? "reverse" : ""}`} style={{ ["--dur" as string]: `${dur}s` }}>
        {loop.map((t, i) => (
          <span key={i} className={className}>
            {t}
            <span aria-hidden className={`mx-3.5 inline-block shrink-0 rounded-full bg-accent md:mx-5 ${dot}`} />
          </span>
        ))}
      </div>
    </div>
  );
}

/*
  Hero editorial "midnight & rose": nama sebagai fokus utama, satu kalimat pengantar,
  kartu mahasiswa bergantung di kanan, dan marquee keahlian horizontal di bawah.
  Tetap sticky supaya section Fokus naik menutupinya seperti tirai.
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
      <Link key={i} href={`/proyek/${hit.slug}`} className="link-draw font-semibold text-ink">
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
  qr = "",
}: {
  p: Profile;
  skills: Skill[];
  tr: Dict["hero"];
  links?: { title: string; slug: string }[];
  qr?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedSafe();
  const [paused, setPaused] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const k = (from: number, to: number) => (reduce ? [from, from] : [from, to]);

  const zoom = [0, 0.375];
  const textY = useTransform(scrollYProgress, zoom, k(0, -70));
  const fade = useTransform(scrollYProgress, [0, 0.3], k(1, 0));
  const cardY = useTransform(scrollYProgress, zoom, k(0, 40));
  const cardRotate = useTransform(scrollYProgress, zoom, k(0, -8));
  const dim = useTransform(scrollYProgress, [0.375, 1], [0, 0.5]);

  // Nama lengkap: baris pertama semua kata kecuali yang terakhir, baris kedua kata terakhir (miring, rose)
  const words = p.name.trim().split(/\s+/);
  const first = words.length > 1 ? words.slice(0, -1).join(" ") : words[0];
  const second = words.length > 1 ? words[words.length - 1] : "";


  const card = (interactive: boolean) => (
    <ScrapCard
      name={p.name}
      role={p.headline.replace(/\.$/, "")}
      photo={p.photoUrl}
      casual={(p as Profile & { photoCasualUrl?: string }).photoCasualUrl ?? ""}
      email={p.email}
      qr={qr}
      labels={tr.scrap}
      interactive={interactive}
    />
  );

  const categories = [...new Set(skills.map((s) => s.category.toUpperCase()))];
  const names = skills.map((s) => s.name);

  return (
    <section ref={ref} id="top" className="relative h-[200svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden bg-bg">
        {/* Peralihan halus navy → burgundy */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_70%_at_88%_10%,var(--burgundy),transparent_70%)] opacity-90"
        />
        <ArtBackdrop />

        <div className="wrap relative grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] items-end gap-10 pt-20 pb-[clamp(1.25rem,4svh,2.5rem)] sm:items-center sm:pb-4 lg:pb-5 lg:grid-cols-[1.3fr_0.7fr]">
          <motion.div style={{ y: textY, opacity: fade }} className="relative">
            {/* Di HP dan tablet: status + peran di kiri, kartu mini di kanan dalam satu baris, jadi tidak ada ruang kosong di atas nama */}
            {/* Jarak antarbagian di HP ikut tinggi layar (svh): rapat di HP pendek, lega di HP tinggi, tanpa ruang kosong besar */}
            <div className="mb-[clamp(1rem,5.5svh,3.25rem)] flex items-center justify-between gap-4 sm:mb-5">
            <motion.div
              className="flex min-w-0 flex-col items-start gap-2 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
            >
              {p.status ? (
                <span className="inline-flex items-baseline gap-2 text-[13px] leading-snug text-ink sm:text-sm lg:items-center">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                    <span className="relative inline-flex size-2 rounded-full bg-accent" />
                  </span>
                  {p.status}
                </span>
              ) : null}
              <span aria-hidden className="hidden h-3 w-px bg-line lg:block" />
              <span className="eyebrow leading-snug">{p.role}</span>
            </motion.div>

            {/* Kartu mini: jatuh dari atas lalu berayun sampai diam (tetap jalan walau mode kurangi animasi aktif) */}
            <MotionConfig reducedMotion="never">
              <motion.div
                aria-hidden
                className="relative z-10 h-[84px] w-[130px] shrink-0 min-[380px]:h-[98px] min-[380px]:w-[152px] sm:h-[107px] sm:w-[167px] lg:hidden"
                initial={{ y: -320, rotate: 0 }}
                animate={{ y: 0, rotate: [0, 9, -6, 3.5, -1.5, 0] }}
                transition={{
                  y: { type: "spring", stiffness: 70, damping: 11, mass: 0.9, delay: 0.35 },
                  rotate: { duration: 2.2, delay: 0.75, ease: "easeOut", times: [0, 0.2, 0.45, 0.65, 0.85, 1] },
                }}
                style={{ transformOrigin: "50% -40%" }}
              >
                <div className="origin-top-left scale-[0.34] min-[380px]:scale-[0.4] sm:scale-[0.44]">{card(false)}</div>
              </motion.div>
            </MotionConfig>
            </div>

            <h1
              aria-label={p.name}
              className="font-serif text-[clamp(2.5rem,13vw,3.8rem)] font-semibold sm:text-[clamp(2.6rem,min(7vw,11svh),6.25rem)] leading-[0.88] tracking-[-0.01em] text-ink"
            >
              <span aria-hidden className="-mt-[0.12em] block overflow-hidden pt-[0.12em] pb-[0.05em]">
                <motion.span className="relative inline-block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.1, ease }}>
                  <Letters text={first} />
                  {/* Kilau kecil yang berputar pelan di ujung baris pertama */}
                  <svg viewBox="0 0 24 24" className="name-spark absolute -top-[0.05em] -right-[0.5em] size-[0.32em] text-accent" aria-hidden>
                    <path d="M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z" fill="currentColor" />
                  </svg>
                </motion.span>
              </span>
              {second ? (
                <span aria-hidden className="-mt-[0.12em] -mb-[0.24em] block overflow-hidden pt-[0.12em] pb-[0.32em] pl-[0.85em]">
                  <motion.span
                    className="relative inline-block font-medium text-accent italic"
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1, delay: 0.22, ease }}
                  >
                    <Letters text={second} />
                    {/* Goresan tangan yang tergambar di bawah nama belakang */}
                    <svg viewBox="0 0 300 24" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.2em] left-[2%] h-[0.26em] w-[98%]" aria-hidden>
                      <path className="name-swash" d="M4 16C60 6 120 4 180 9C220 12 258 15 296 6" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
                    </svg>
                  </motion.span>
                </span>
              ) : null}
            </h1>

            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease }}>
              {/* Headline diketik seperti di terminal saat halaman pertama dibuka */}
              <p className="mt-[clamp(0.9rem,3.5svh,2rem)] max-w-[42ch] font-mono text-[14px] leading-[1.6] text-ink sm:mt-5 sm:text-[15px] sm:leading-[1.7] md:text-lg">
                <TypedLine text={p.headline} delay={350} />
              </p>
              {p.intro ? (
                <p className="hero-intro mt-[clamp(0.6rem,2svh,1.25rem)] max-w-md border-l-2 border-accent pl-3.5 text-[13px] leading-relaxed text-ink/75 sm:mt-4 sm:pl-4 sm:text-sm">
                  {linkify(p.intro, links)}
                </p>
              ) : null}
            </motion.div>

            <motion.div
              className="hero-cta mt-[clamp(1.1rem,5.5svh,3.25rem)] flex flex-wrap gap-2 sm:mt-6 sm:gap-3"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease }}
            >
              <a href="#proyek" className="btn bg-accent text-accent-ink hover:bg-ink hover:text-bg">
                {tr.seeWork} <span className="arrow" aria-hidden>→</span>
              </a>
              <a href="#kontak" className="btn btn-ghost">
                {tr.sayHello}
              </a>
              {p.cvUrl ? (
                <a href={p.cvUrl} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  {tr.cv}
                </a>
              ) : null}
            </motion.div>
          </motion.div>

          {/* Kartu jatuh dari atas layar mengikuti tali lanyard, memantul, lalu berayun sampai diam */}
          <MotionConfig reducedMotion="never">
            <motion.div
              className="relative mx-auto hidden w-full max-w-[400px] justify-center pt-10 lg:flex"
              initial={{ y: "-105vh", rotate: 0 }}
              animate={{ y: 0, rotate: [0, 5, -3.5, 2, -0.8, 0] }}
              transition={{
                y: { type: "spring", stiffness: 55, damping: 10, mass: 1.1, delay: 0.3 },
                rotate: { duration: 2.6, delay: 0.85, ease: "easeOut", times: [0, 0.2, 0.45, 0.65, 0.85, 1] },
              }}
              style={{ transformOrigin: "50% -60vh" }}
            >
              <motion.div style={{ y: cardY, rotate: cardRotate, transformOrigin: "50% -40vh" }}>{card(true)}</motion.div>
            </motion.div>
          </MotionConfig>
        </div>

        {/* Marquee keahlian: dua baris horizontal (HP: satu baris), tenang */}
        {skills.length ? (
          <motion.div
            className={`marquee-band relative flex items-center border-t border-line py-1.5 sm:pt-2.5 sm:pb-3 md:pt-3.5 md:pb-5 ${paused ? "is-paused" : ""}`}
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
              className="marquee-edit grid min-w-0 flex-1 gap-1.5 [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_90%,transparent)] md:gap-2"
            >
              {/* Atas: kategori, kanan → kiri. Disembunyikan di HP: satu baris skill sudah cukup dan lebih hemat tempat */}
              <div className="hidden sm:block">
              <Row
                items={categories}
                speed={26}
                charPx={9}
                dot="size-[3px] opacity-80"
                className="font-mono text-[11px] leading-4 tracking-[0.2em] text-muted md:text-[11px]"
              />
              </div>
              {/* Bawah: nama skill, kiri → kanan, sedikit lebih cepat untuk kesan kedalaman */}
              <Row
                items={names}
                reverse
                speed={34}
                charPx={10}
                dot="size-1 opacity-60"
                className="font-serif text-[16px] leading-6 italic text-ink md:text-[17px]"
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

        {/* Menggelap saat tirai Fokus menutup */}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-40 bg-black" style={{ opacity: dim }} />
      </div>
    </section>
  );
}
