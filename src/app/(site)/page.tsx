import { notFound } from "next/navigation";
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
import SkillLogo from "@/components/site/SkillLogo";
import PhotoStack from "@/components/site/PhotoStack";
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
  const focus = focusRaw.map((x) => localize(x, lang));
  const projects = projectsRaw.map((x) => localize(x, lang));
  // Kolom peran (roles) dibaca lewat SQL langsung, sama seperti foto non formal di atas
  const roleRows = await db
    .$queryRawUnsafe<{ id: number; roles: string; rolesEn: string }[]>("SELECT id, roles, rolesEn FROM Experience")
    .catch(() => []);
  const experiences = expRaw.map((x) => {
    const r = roleRows.find((row) => Number(row.id) === x.id);
    return localize({ ...x, roles: r?.roles ?? "", rolesEn: r?.rolesEn ?? "" }, lang);
  });
  const skills = skillsRaw.map((x) => localize(x, lang));
  const certs = certsRaw.map((x) => localize(x, lang));

  const skillGroups = skills.reduce<Record<string, string[]>>((acc, s) => {
    (acc[s.category] ??= []).push(s.name);
    return acc;
  }, {});

  // Baris pendidikan berupa linimasa kecil; kalau kosong, kembali ke program studi + universitas
  const eduNode = education.length ? (
    <ol className="edu relative grid gap-3">
      <span aria-hidden className="absolute top-2 bottom-2 left-[4px] w-px bg-line" />
      {education.map((e, k) => (
        <li key={e.school} className="relative pl-6">
          <span
            aria-hidden
            className={`absolute top-[0.45em] left-0 size-[9px] rounded-full border-2 ${k === 0 ? "border-accent bg-accent" : "border-muted/60 bg-surface"}`}
          />
          <p className="font-medium leading-snug">{e.school}</p>
          {e.program ? <p className="text-sm leading-snug text-muted">{e.program}</p> : null}
          {e.years ? <p className="mt-1 font-mono text-[11px] tracking-[0.14em] text-muted/80">{e.years}</p> : null}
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
        <Hero p={p} skills={skills} tr={tr.hero} links={projects.map(({ title, slug }) => ({ title, slug }))} />

        {/* Karya langsung setelah hero: naik menutupi hero seperti tirai, jadi bukti terlihat di layar kedua */}
        <Sheet id="proyek" className="z-10 -mt-[100svh] bg-surface py-16 md:py-32">
          <div className="wrap">
            <SectionHead
              n="01"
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

        {focus.length ? <FocusStage items={focus} tr={tr.focus} /> : null}

        {experiences.length ? (
          <Sheet id="pengalaman" className="z-30 bg-surface py-16 md:py-32">
            <div className="wrap">
              <SectionHead n="03" label={tr.exp.label} title={tr.exp.title} center />
              <ExperienceReasons items={experiences} tr={tr.exp} me={p.name} />
            </div>
          </Sheet>
        ) : null}

        <section id="tentang" className="relative z-30 overflow-hidden bg-bg py-14 md:py-24">
          {/* Gema kontur di pojok kiri atas, senada dengan hero dan kontak */}
          <Contours className="pointer-events-none absolute top-[-30%] left-[-45%] w-[110%] max-w-none opacity-60 md:top-[-40%] md:left-[-22%] md:w-[60%]" />
          <InView className="about wrap relative grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="eyebrow mb-4">04 — {tr.about.label}</p>
              <h2 className="h-section !text-[clamp(1.75rem,3vw,2.5rem)]">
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
              <p className="about-fade mt-4 max-w-[34rem] text-[15px] leading-[1.7] text-muted sm:mt-5 sm:text-base" style={{ ["--k" as string]: 1 }}>
                {p.bio}
              </p>

              {p.photoUrl ? (
                <PhotoStack
                  formal={p.photoUrl}
                  casual={p.photoCasualUrl}
                  alt={`${tr.about.photo} ${p.name}`}
                  captions={[`${p.name.split(/\s+/)[0]} · ${p.location || "Bandung"}`, tr.about.offDuty]}
                  note={tr.about.photoNote}
                  swapLabel={tr.about.swap}
                />
              ) : null}
            </div>
            <div className="grid content-start gap-6">
              {/* Spec sheet: baris muncul berurutan, garis pemisah tergambar */}
              <div className="spec overflow-hidden rounded-2xl border border-line bg-surface">
                <h3 className="px-5 pt-5 font-serif text-lg font-semibold text-ink sm:px-7 sm:pt-6">{tr.about.spec}</h3>
                <dl className="px-5 pt-1 pb-2 sm:px-7">
                  {spec.map(([k, v], i) => (
                    <div
                      key={k}
                      className="spec-row group relative grid grid-cols-[6.5rem_1fr] gap-3 py-3 text-[15px] sm:grid-cols-[9rem_1fr] sm:gap-4"
                      style={{ ["--k" as string]: i }}
                    >
                      <span aria-hidden className="spec-rule absolute inset-x-0 bottom-0 h-px origin-left bg-line" />
                      <dt className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase sm:pt-0.5">{k}</dt>
                      <dd className="transition-transform duration-300 group-hover:translate-x-1">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {Object.keys(skillGroups).length ? (
                /* Daftar keahlian, senada dengan spec sheet */
                <div className="rounded-2xl border border-line bg-surface">
                  <h3 className="px-5 pt-5 font-serif text-lg font-semibold text-ink sm:px-7 sm:pt-6">{tr.about.skills}</h3>
                  {/* Tiap kategori: label bergradasi + deretan ikon kaca di dalam kotak seleksi ala editor desain */}
                  <div className="tools-rows grid gap-7 px-5 pt-5 pb-7 sm:px-7 sm:pb-8">
                    {(() => {
                      let n = 0;
                      return Object.entries(skillGroups).map(([cat, names]) => (
                        <div key={cat} className="tools-row">
                          <h4 className="tools-label">{cat}</h4>
                          <div className="tools-select">
                            {["tl", "tc", "tr", "ml", "mr", "bl", "bc", "br"].map((h) => (
                              <span key={h} aria-hidden className={`tools-handle tools-handle-${h}`} />
                            ))}
                            <ul className="tools-grid">
                              {names.map((name) => {
                                n += 1;
                                return (
                                  <li key={name} className="tools-tile tool-tile" style={{ ["--k" as string]: n }}>
                                    <SkillLogo name={name} brand className="tools-icon" />
                                    <span className="tools-tip">{name}</span>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              ) : null}
              {certs.length ? (
                <div>
                  <h3 className="eyebrow mb-3">{tr.about.certs}</h3>
                  {/* Kartu bergaya piagam: segel rose, penerbit, judul, tahun, dan tautan ke PDF aslinya */}
                  <ul className="cert-grid">
                    {certs.map((c) => {
                      const body = (
                        <>
                          <span aria-hidden className="cert-seal">
                            <span>★</span>
                          </span>
                          <span className="cert-issuer">{c.issuer}</span>
                          <span className="cert-title">{c.title}</span>
                          <span className="cert-foot">
                            {c.year ? <span className="cert-year">{c.year}</span> : <span />}
                            {c.url ? (
                              <span className="cert-open">
                                {tr.about.certView} <span aria-hidden>↗</span>
                              </span>
                            ) : null}
                          </span>
                        </>
                      );
                      return (
                        <li key={c.id}>
                          {c.url ? (
                            <a href={c.url} target="_blank" rel="noreferrer" className="cert-card is-link">
                              {body}
                            </a>
                          ) : (
                            <div className="cert-card">{body}</div>
                          )}
                        </li>
                      );
                    })}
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
              <h2 className="h-section">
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
              {/* HP: form ada di bawah daftar profil; pintasan supaya tidak perlu menggulir satu layar penuh */}
              <a
                href="#form-kontak"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-muted/80 px-5 text-sm font-semibold transition-colors hover:border-ink lg:hidden"
              >
                {tr.contact.toForm}
                <span aria-hidden className="text-accent">↓</span>
              </a>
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
            <div id="form-kontak" className="scroll-mt-24">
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
