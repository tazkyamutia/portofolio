import Link from "next/link";
import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "404" };

/* Halaman 404 senada dengan meja retro: monitor kecil dengan pesan error dan jalan pulang */
export default async function NotFound() {
  const tr = t(await getLang());
  return (
    <main id="main" className="nf">
      <div className="nf-monitor" aria-hidden>
        <div className="nf-screen">
          <p className="nf-code">404</p>
          <p className="nf-err">{tr.notFound.error}</p>
          <p className="nf-prompt">
            &gt; cd ~/beranda<span className="nf-caret" />
          </p>
        </div>
        <div className="nf-neck" />
        <div className="nf-base" />
      </div>
      <h1 className="font-serif font-semibold text-[clamp(2rem,5vw,3.25rem)] leading-tight">{tr.notFound.title}</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">{tr.notFound.body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          {tr.notFound.home} <span className="arrow" aria-hidden>→</span>
        </Link>
        <Link href="/#proyek" className="btn btn-ghost">
          {tr.notFound.work}
        </Link>
      </div>
    </main>
  );
}
