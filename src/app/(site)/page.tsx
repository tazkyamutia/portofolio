/* eslint-disable @next/next/no-img-element */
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
  const casual = await db
    .$queryRawUnsafe<{ photoCasualUrl: string }[]>("SELECT photoCasualUrl FROM Profile LIMIT 1")
    .then((r) => r[0]?.photoCasualUrl ?? "")
    .catch(() => "");
  const p = { ...localize(raw, lang), photoCasualUrl: casual };
  const focus = focusRaw.map((x) => localize(x, lang));
  const projects = projectsRaw.map((x) => localize(x, lang));
  const experiences = expRaw.map((x) => localize(x, lang));
  const skills = skillsRaw.map((x) => localize(x, lang));
  const certs = certsRaw.map((x) => localize(x, lang));

  const skillGroups = skills.reduce<Record<string, string[]>>((acc, s) => {
    (acc[s.category] ??= []).push(s.name);
    return acc;
  }, {});

  const spec = [
    [tr.about.name, p.name],
    [tr.about.location, p.location],
    [tr.about.major, [p.major, p.university].filter(Boolean).join(", ")],
    [tr.about.now, p.now],
    [tr.about.status, p.status],
  ].filter(([, v]) => v);

  return (
    <>
      <Nav name={p.name} cvUrl={p.cvUrl} lang={lang} tr={tr.nav} />
      <main id="main">
        <Hero p={p} skills={skills} tr={tr.hero} links={projects.map(({ title, slug }) => ({ title, slug }))} />

        {focus.length ? <FocusStage items={focus} tr={tr.focus} /> : null}

        <Sheet id="proyek" className="z-20 bg-bg py-24 md:py-32">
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
          <Sheet id="pengalaman" className="z-30 bg-surface py-24 md:py-32">
            <div className="wrap">
              <SectionHead n="03" label={tr.exp.label} title={tr.exp.title} />
              <ExperienceReasons items={experiences} tr={tr.exp} />
            </div>
          </Sheet>
        ) : null}

        <section id="tentang" className="relative z-30 bg-bg py-24 md:py-32">
          <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="eyebrow mb-4">04 — {tr.about.label}</p>
              <h2 className="font-serif text-[clamp(2rem,4vw,3.25rem)] leading-[1.02]">
                {tr.about.titleA}{" "}
                <em className="text-accent">{tr.about.titleEm}</em>{" "}
                {tr.about.titleB}
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-muted">{p.bio}</p>
              <div className="mt-10">
                <p className="eyebrow mb-4">{tr.about.interests}</p>
                <ul className="flex flex-wrap gap-2">
                  {tr.about.interestList.map((x) => (
                    <li
                      key={x}
                      className="rounded-full border border-line px-4 py-2 text-sm"
                    >
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              {p.photoUrl ? (
                <div className="mt-10 aspect-[4/5] max-w-sm overflow-hidden rounded-2xl">
                  <img
                    src={p.photoUrl}
                    alt={`${tr.about.photo} ${p.name}`}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              ) : null}
            </div>
            <div className="grid gap-10">
              <div className="rounded-2xl border border-line bg-surface p-7">
                <p className="eyebrow mb-5">{tr.about.spec}</p>
                <dl className="divide-y divide-line">
                  {spec.map(([k, v]) => (
                    <div
                      key={k}
                      className="grid grid-cols-[6.5rem_1fr] gap-3 py-3 text-[15px] sm:grid-cols-[9rem_1fr] sm:gap-4"
                    >
                      <dt className="text-muted">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {Object.keys(skillGroups).length ? (
                <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
                  {Object.entries(skillGroups).map(([cat, names]) => (
                    <div key={cat}>
                      <h3 className="eyebrow mb-3">{cat}</h3>
                      {/* Chip yang membungkus ke baris berikutnya: ringkas di HP, rapi di laptop */}
                      <ul className="flex flex-wrap gap-2">
                        {names.map((n) => (
                          <li key={n} className="rounded-full border border-line px-3.5 py-1.5 text-sm transition-colors hover:border-accent hover:text-accent">
                            {n}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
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
          </div>
        </section>

        <section
          id="kontak"
          className="relative z-30 overflow-hidden border-t border-line bg-surface py-24 md:py-32"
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
              <ContactForm lang={lang} tr={tr.contact} />
            </div>
          </div>
        </section>
      </main>
      <Footer p={p} />
    </>
  );
}
