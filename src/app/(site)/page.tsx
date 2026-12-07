/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { localize, t } from "@/lib/i18n";
import Nav from "@/components/site/Nav";
import Hero from "@/components/site/Hero";
import WorksReel from "@/components/site/WorksReel";
import Sheet from "@/components/site/Sheet";
import ExperienceReasons from "@/components/site/ExperienceReasons";
import { Contours } from "@/components/site/ArtBackdrop";
import FocusStage from "@/components/site/FocusStage";
import InView from "@/components/site/InView";
import SectionHead from "@/components/site/SectionHead";
import ContactForm from "@/components/site/ContactForm";
import Footer, { socialLinks } from "@/components/site/Footer";

export const dynamic = "force-dynamic";

export default async function Home() {
  const lang = await getLang();
  const tr = t(lang);
  const [raw, focusRaw, projectsRaw, expRaw, skillsRaw, certsRaw] =
    await Promise.all([
      db.profile.findFirst(),
      db.focusArea.findMany({ orderBy: { order: "asc" } }),
      db.project.findMany({
        where: { published: true },
        orderBy: [{ featured: "desc" }, { order: "asc" }],
      }),
      db.experience.findMany({ orderBy: { order: "asc" } }),
      db.skill.findMany({ orderBy: { order: "asc" } }),
      db.certificate.findMany({ orderBy: { order: "asc" } }),
    ]);
  if (!raw) notFound();

  // Semua isi CMS diganti ke bahasa aktif (kolom En kosong = tetap bahasa Indonesia)
  // Foto non formal dibaca lewat SQL langsung supaya tetap muncul walau Prisma Client belum di-generate ulang
  const extra = await db
    .$queryRawUnsafe<{ photoCasualUrl: string; education: string }[]>("SELECT photoCasualUrl, education FROM Profile LIMIT 1")
    .then((r) => r[0] ?? { photoCasualUrl: "", education: "" })
    .catch(() => ({ photoCasualUrl: "", education: "" }));
  const casual = extra.photoCasualUrl ?? "";
  // Riwayat pendidikan: "Institusi | Program | Program (EN) | Tahun" per baris, terbaru di atas
  const education = (extra.education ?? "")
    .split(/\r?\n/)
    .map((line) => line.split("|").map((x) => x.trim()))
    .filter(([school]) => school)
    .map(([school, program = "", programEn = "", years = ""]) => ({
      school,
      program: (lang === "en" && programEn) || program,
      years,
    }));
  const p = { ...localize(raw, lang), photoCasualUrl: casual };
  // QR asli di boarding pass: mengarah ke LinkedIn (atau email bila LinkedIn kosong)
  const qrTarget = p.linkedin || (p.email ? `mailto:${p.email}` : "");
  const qr = qrTarget
    ? await QRCode.toString(qrTarget, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#3b2629", light: "#ffffff" } })
    : "";
  const focus = focusRaw.map((x) => localize(x, lang));
  const projects = projectsRaw.map((x) => localize(x, lang));
  const experiences = expRaw.map((x) => localize(x, lang));
  const skills = skillsRaw.map((x) => localize(x, lang));
  const certs = certsRaw.map((x) => localize(x, lang));

  const skillGroups = skills.reduce<Record<string, string[]>>((acc, s) => {
    (acc[s.category] ??= []).push(s.name);
    return acc;
  }, {});

  // Baris pendidikan berupa linimasa kecil; kalau kosong, kembali ke program studi + universitas
  const eduNode = education.length ? (
    <ol className="edu relative grid gap-4">
      <span aria-hidden className="absolute top-2 bottom-2 left-[4px] w-px bg-line" />
      {education.map((e, k) => (
        <li key={e.school} className="relative pl-6">
          <span
            aria-hidden
            className={`absolute top-[0.45em] left-0 size-[9px] rounded-full border-2 ${k === 0 ? "border-accent bg-accent" : "border-muted/60 bg-surface"}`}
          />
          <p className="font-medium leading-snug">{e.school}</p>
          {e.program ? <p className="text-sm leading-snug text-muted">{e.program}</p> : null}
          {e.years ? <p className="mt-1 font-mono text-[11px] tracking-[0.12em] text-muted/80">{e.years}</p> : null}
        </li>
      ))}
    </ol>
  ) : null;
  const spec: [string, React.ReactNode][] = (
    [
      [tr.about.education, eduNode ?? [p.major, p.university].filter(Boolean).join(", ")],
      [tr.about.now, p.now],
    ] as [string, React.ReactNode][]
  ).filter(([, v]) => v);

  return (
    <>
      <Nav name={p.name} cvUrl={p.cvUrl} lang={lang} tr={tr.nav} />
      <main id="main">
        <Hero p={p} skills={skills} tr={tr.hero} qr={qr} links={projects.map(({ title, slug }) => ({ title, slug }))} />

        {focus.length ? <FocusStage items={focus} tr={tr.focus} /> : null}

        <Sheet id="proyek" className="z-20 bg-bg py-16 md:py-32">
          <div className="wrap">
            <SectionHead
              n="02"
              label={tr.work.label}
              title={
                <>
                  {tr.work.titleA}{" "}
                  <em className="text-accent">{tr.work.titleEm}</em>
                </>
              }
            >
              {tr.work.lead}
            </SectionHead>
          </div>
          <WorksReel projects={projects} tr={tr.work} />
        </Sheet>

        {experiences.length ? (
          <Sheet id="pengalaman" className="z-30 bg-surface py-16 md:py-32">
            <div className="wrap">
              <SectionHead n="03" label={tr.exp.label} title={tr.exp.title} />
              <ExperienceReasons items={experiences} tr={tr.exp} me={p.name} />
            </div>
          </Sheet>
        ) : null}

        <section id="tentang" className="relative z-30 overflow-hidden bg-bg py-16 md:py-32">
          {/* Gema kontur di pojok kiri atas, senada dengan hero dan kontak */}
          <Contours className="pointer-events-none absolute top-[-30%] left-[-45%] w-[110%] max-w-none opacity-60 md:top-[-40%] md:left-[-22%] md:w-[60%]" />
          <InView className="about wrap relative grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="eyebrow mb-4">04 — {tr.about.label}</p>
              <h2 className="font-serif text-[clamp(1.75rem,4vw,3.25rem)] leading-[1.05]">
                {tr.about.titleA}{" "}
                <em className="relative inline-block text-accent">
                  {tr.about.titleEm}
                  {/* Goresan tangan yang tergambar di bawah kata kunci */}
                  <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.12em] left-0 h-[0.22em] w-full">
                    <path className="about-swash" d="M4 16C60 6 120 4 180 9C220 12 258 15 296 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                </em>{" "}
                {tr.about.titleB}
              </h2>
              <p className="about-fade mt-4 max-w-[34rem] text-[15px] leading-[1.7] text-muted sm:mt-6 sm:text-base lg:text-lg lg:leading-relaxed" style={{ ["--k" as string]: 1 }}>
                {p.bio}
              </p>

              {p.photoUrl ? (
                <div className="mt-10 aspect-[4/5] max-w-[17rem] overflow-hidden rounded-2xl sm:max-w-sm">
                  <img
                    src={p.photoUrl}
                    alt={`${tr.about.photo} ${p.name}`}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              ) : null}
            </div>
            <div className="grid content-start gap-10">
              {/* Spec sheet bergaya jendela dokumen: baris muncul berurutan, garis pemisah tergambar */}
              <div className="spec overflow-hidden rounded-2xl border border-line bg-surface">
                <div className="flex h-10 items-center gap-2 border-b border-line bg-bg/50 px-4">
                  <span aria-hidden className="flex gap-1.5">
                    <span className="size-2 rounded-full bg-accent" />
                    <span className="size-2 rounded-full bg-muted/60" />
                    <span className="size-2 rounded-full bg-muted/30" />
                  </span>
                  <span className="ml-2 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">{tr.about.spec}</span>
                  <span className="ml-auto flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                    <span className="live-dot" aria-hidden />
                    {p.location?.split(",")[0]}
                  </span>
                </div>
                <dl className="px-5 py-2 sm:px-7">
                  {spec.map(([k, v], i) => (
                    <div
                      key={k}
                      className="spec-row group relative grid grid-cols-[6.5rem_1fr] gap-3 py-3.5 text-[15px] sm:grid-cols-[9rem_1fr] sm:gap-4"
                      style={{ ["--k" as string]: i }}
                    >
                      <span aria-hidden className="spec-rule absolute inset-x-0 bottom-0 h-px origin-left bg-line" />
                      <span aria-hidden className="absolute top-3.5 bottom-3.5 -left-5 w-0.5 origin-top scale-y-0 rounded-full bg-accent transition-transform duration-300 group-hover:scale-y-100 sm:-left-7" />
                      <dt className="font-mono text-[11px] tracking-[0.12em] text-muted uppercase sm:pt-0.5">{k}</dt>
                      <dd className="transition-transform duration-300 group-hover:translate-x-1">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {Object.keys(skillGroups).length ? (
                /* Daftar keahlian dalam panel bergaya dokumen, senada dengan spec sheet */
                <div className="overflow-hidden rounded-2xl border border-line bg-surface">
                  <div className="flex h-10 items-center gap-2 border-b border-line bg-bg/50 px-4">
                    <span aria-hidden className="flex gap-1.5">
                      <span className="size-2 rounded-full bg-accent" />
                      <span className="size-2 rounded-full bg-muted/60" />
                      <span className="size-2 rounded-full bg-muted/30" />
                    </span>
                    <span className="ml-2 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">{tr.about.skills}</span>
                    <span className="ml-auto font-mono text-[11px] tracking-[0.14em] text-muted tabular-nums">
                      {String(skills.length).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="grid gap-7 p-5 sm:p-7">
                    {(() => {
                      let n = 0;
                      return Object.entries(skillGroups).map(([cat, names]) => (
                        <div key={cat}>
                          <h3 className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                            {cat}
                            <span aria-hidden className="h-px flex-1 bg-line" />
                            <span className="tabular-nums">{names.length}</span>
                          </h3>
                          {/* Indeks bergaya editorial: nomor kecil, nama serif, garis rambut di antara baris */}
                          <ul className="grid sm:grid-cols-2 sm:gap-x-8">
                            {names.map((name) => {
                              n += 1;
                              return (
                                <li
                                  key={name}
                                  className="tool-tile group flex items-baseline gap-3 border-b border-line py-2.5"
                                  style={{ ["--k" as string]: n }}
                                >
                                  <span aria-hidden className="w-5 font-mono text-[11px] text-muted/80 tabular-nums">
                                    {String(n).padStart(2, "0")}
                                  </span>
                                  <span className="font-serif text-[1.15rem] leading-snug transition-[color,transform] duration-500 group-hover:translate-x-1 group-hover:text-accent">
                                    {name}
                                  </span>
                                  <span aria-hidden className="ml-auto size-1 self-center rounded-full bg-line transition-colors duration-500 group-hover:bg-accent" />
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              ) : null}
              {certs.length ? (
                <div>
                  <h3 className="eyebrow mb-3">{tr.about.certs}</h3>
                  <ul className="border-t border-line">
                    {certs.map((c) => (
                      <li key={c.id} className="border-b border-line">
                        {c.url ? (
                          <a
                            href={c.url}
                            target="_blank"
                            rel="noreferrer"
                            className="group flex min-h-14 items-center justify-between gap-4 py-3"
                          >
                            <span>
                              {c.title}{" "}
                              <span className="text-muted">· {c.issuer}</span>
                            </span>
                            <span className="text-sm text-muted transition-transform group-hover:translate-x-1">
                              {c.year} ↗︎
                            </span>
                          </a>
                        ) : (
                          <div className="flex min-h-14 items-center justify-between gap-4 py-3">
                            <span>
                              {c.title}{" "}
                              <span className="text-muted">· {c.issuer}</span>
                            </span>
                            <span className="text-sm text-muted">{c.year}</span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </InView>
        </section>

        <section
          id="kontak"
          className="relative z-30 overflow-hidden border-t border-line bg-surface py-16 md:py-32"
        >
          {/* Gema kontur dari hero, di pojok kanan bawah */}
          <Contours className="pointer-events-none absolute right-[-40%] bottom-[-45%] w-[120%] max-w-none opacity-70 md:right-[-18%] md:bottom-[-60%] md:w-[70%]" />
          <div className="wrap relative grid gap-14 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="eyebrow mb-4">05 — {tr.contact.label}</p>
              <h2 className="font-serif text-[clamp(2.25rem,5vw,3.75rem)] leading-[1]">
                {tr.contact.titleA}{" "}
                <em className="text-accent">{tr.contact.titleEm}</em>
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
                {tr.contact.lead}
              </p>
              {p.email ? (
                <a
                  href={`mailto:${p.email}`}
                  className="group mt-10 inline-flex min-h-11 max-w-full items-baseline gap-3 py-1 font-serif text-[clamp(1.35rem,3vw,2.25rem)] font-semibold break-all"
                >
                  <span className="link-draw">{p.email}</span>
                  <span
                    className="text-accent transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                    aria-hidden
                  >
                    ↗︎
                  </span>
                </a>
              ) : null}
              <p className="eyebrow mt-12 mb-3">{tr.contact.elsewhere}</p>
              <ul className="border-t border-line">
                {socialLinks(p)
                  .filter((l) => l.label !== "Email")
                  .map((l) => (
                    <li key={l.label} className="border-b border-line">
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex min-h-14 items-center justify-between py-3"
                      >
                        <span className="transition-transform duration-300 group-hover:translate-x-1">
                          {l.label}
                        </span>
                        <span
                          className="text-muted transition-colors group-hover:text-accent"
                          aria-hidden
                        >
                          ↗︎
                        </span>
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-5">{tr.contact.or}</p>
              <ContactForm lang={lang} tr={tr.contact} email={p.email} />
            </div>
          </div>
        </section>
      </main>
      <Footer p={p} />
    </>
  );
}
