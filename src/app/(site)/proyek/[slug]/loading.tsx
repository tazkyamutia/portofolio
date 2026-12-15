import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

/* Tampil saat halaman detail proyek masih dimuat: monitor retro yang sama dengan 404, berisi bar piksel seperti di hero */
export default async function Loading() {
  const tr = t(await getLang());
  return (
    <div className="nf" role="status" aria-live="polite">
      <div className="nf-monitor" aria-hidden>
        <div className="nf-screen">
          <div className="ld-bar">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />
            ))}
          </div>
          <p className="nf-err">{tr.hero.desk.loading}</p>
        </div>
        <div className="nf-neck" />
        <div className="nf-base" />
      </div>
      <span className="sr-only">{tr.hero.desk.loading}</span>
    </div>
  );
}
