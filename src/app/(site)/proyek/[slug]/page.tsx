import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { localize, t } from "@/lib/i18n";
import Nav from "@/components/site/Nav";
import Cover from "@/components/site/Cover";
import Footer from "@/components/site/Footer";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const raw = await db.project.findUnique({ where: { slug } });
  if (!raw) return {};
  const p = localize(raw, await getLang());
  return { title: p.title, description: p.summary, openGraph: { title: p.title, description: p.summary, type: "article" }, twitter: { card: "summary_large_image", title: p.title, description: p.summary } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const lang = await getLang();
  const tr = t(lang);
  const [profileRaw, projectRaw, all] = await Promise.all([
    db.profile.findFirst(),
    db.project.findUnique({ where: { slug } }),
    db.project.findMany({ where: { published: true }, orderBy: [{ featured: "desc" }, { order: "asc" }], select: { slug: true, title: true } }),
  ]);
  if (!profileRaw || !projectRaw || !projectRaw.published) notFound();
  const profile = localize(profileRaw, lang);
  const project = localize(projectRaw, lang);

  const idx = all.findIndex((x) => x.slug === slug);
  const next = all[(idx + 1) % all.length];
  const blocks = [
    [tr.project.problem, project.problem],
    [tr.project.role, project.role],
    [tr.project.process, project.process],
    [tr.project.result, project.result],
  ].filter(([, v]) => v);

  return (
    <>
      <Nav name={profile.name} cvUrl={profile.cvUrl} home={false} lang={lang} tr={tr.nav} />
      <main id="main" className="pt-28 md:pt-36">
        <div className="wrap">
          <Link href="/#proyek" className="link-draw text-sm text-muted hover:text-ink">
            ← {tr.project.back}
          </Link>
          <div className="mt-8 grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
            <div>
              <p className="eyebrow mb-4">{project.subtitle}</p>
              <h1 className="font-serif font-semibold text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.95]">{project.title}</h1>
            </div>
            <p className="text-lg leading-relaxed text-muted">{project.summary}</p>
          </div>

          <dl className="mt-12 grid gap-6 border-y border-line py-6 sm:grid-cols-3">
            {/* Kolom yang belum diisi di admin tidak ditampilkan (daripada tanda "—") */}
            {project.year ? (
              <div>
                <dt className="eyebrow">{tr.project.year}</dt>
                <dd className="mt-1.5">{project.year}</dd>
              </div>
            ) : null}
            {project.tech ? (
              <div>
                <dt className="eyebrow">{tr.project.tech}</dt>
                <dd className="mt-1.5">{project.tech}</dd>
              </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-3 sm:col-start-3 sm:justify-end">
              {project.demoUrl ? (
                <a href={project.demoUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                  {tr.project.demo} <span className="arrow" aria-hidden>↗</span>
                </a>
              ) : null}
              {project.repoUrl ? (
                <a href={project.repoUrl} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  {tr.project.code}
                </a>
              ) : null}
            </div>
          </dl>

          <div className="mt-12 aspect-[16/9] overflow-hidden rounded-2xl border border-line">
            <Cover src={project.coverUrl} shot={project.demoUrl ? project.slug : undefined} title={project.title} className="object-top" />
          </div>

          {blocks.length ? (
            <div className="my-20 grid gap-14 md:my-28">
              {blocks.map(([k, v], i) => (
                <section key={k} className="grid gap-4 border-t border-line pt-8 md:grid-cols-[1fr_2fr] md:gap-12">
                  <h2 className="h-card">
                    <span className="mr-3 font-mono text-xs align-middle text-muted">{String(i + 1).padStart(2, "0")}</span>
                    {k}
                  </h2>
                  <p className="max-w-2xl text-lg leading-relaxed whitespace-pre-line text-muted">{v}</p>
                </section>
              ))}
            </div>
          ) : (
            <div className="my-20" />
          )}
        </div>

        {next && next.slug !== slug ? (
          <Link href={`/proyek/${next.slug}`} className="group block border-t border-line bg-surface py-16 md:py-24">
            <div className="wrap flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow mb-3">{tr.project.next}</p>
                <p className="font-serif font-semibold text-[clamp(2rem,4.5vw,3.5rem)] leading-none transition-transform duration-500 group-hover:translate-x-2">{next.title}</p>
              </div>
              <span className="grid size-14 shrink-0 place-items-center rounded-full border border-line text-xl transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-bg" aria-hidden>
                →
              </span>
            </div>
          </Link>
        ) : null}
      </main>
      <Footer p={profile} />
    </>
  );
}
