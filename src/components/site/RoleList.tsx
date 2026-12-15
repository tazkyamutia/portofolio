/* eslint-disable @next/next/no-img-element */
"use client";
import { useId, useState } from "react";

export type Role = { role: string; period: string; note: string; cert: string };
export type CertLabels = { cert: string; certHide: string; certPdf: string; certOf: string };

/*
  Beberapa peran di organisasi yang sama, sebagai garis waktu (terbaru di atas).
  Peran yang punya sertifikat mendapat tombol; sertifikatnya terselip keluar di bawah peran itu
  seperti kertas yang ditarik dari map, bukan pop-up, jadi bacaan tidak terputus.
  Gambar pratinjau = nama file PDF dengan ekstensi .webp; klik gambar membuka PDF aslinya.
*/
export default function RoleList({ roles, labels }: { roles: Role[]; labels: CertLabels }) {
  const [open, setOpen] = useState<number | null>(null);
  const base = useId();

  return (
    <ol className="relative grid gap-5 border-l border-line pl-5">
      {roles.map((r, k) => {
        const on = open === k;
        const panel = `${base}-cert-${k}`;
        const preview = r.cert.replace(/\.pdf$/i, ".webp");
        return (
          <li key={k} className="relative">
            <span
              aria-hidden
              className={`absolute top-[0.45rem] -left-[calc(1.25rem+4.5px)] size-2 rounded-full ${k === 0 ? "bg-accent" : "border border-muted bg-bg"}`}
            />
            <p className="text-[15px] leading-snug font-semibold">{r.role}</p>
            {r.period ? <p className="mt-1 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">{r.period}</p> : null}
            {r.note ? <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{r.note}</p> : null}

            {r.cert ? (
              <>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={panel}
                  onClick={() => setOpen(on ? null : k)}
                  className={`cert-toggle group mt-3 inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-colors ${
                    on ? "border-accent bg-accent text-accent-ink" : "border-line text-ink hover:border-accent hover:text-accent"
                  }`}
                >
                  <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
                    <path d="M4.5 2.75h7l4 4v10.5h-11z" />
                    <path d="M11.5 2.75v4h4M7.5 11h5M7.5 14h3.5" strokeLinecap="round" />
                  </svg>
                  {on ? labels.certHide : labels.cert}
                  <svg viewBox="0 0 20 20" className={`size-3.5 transition-transform duration-300 ${on ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5.5 8l4.5 4.5L14.5 8" />
                  </svg>
                </button>

                {/* Tinggi beranimasi lewat grid-rows 0fr → 1fr; isi tetap di DOM supaya transisinya mulus */}
                <div id={panel} className={`cert-panel grid ${on ? "is-open" : ""}`} inert={!on}>
                  <div className="min-h-0 overflow-hidden">
                    <a
                      href={r.cert}
                      target="_blank"
                      rel="noreferrer"
                      className="cert-paper group/paper mt-4 block max-w-md rounded-[4px] bg-white p-1.5 shadow-[0_22px_40px_-22px_rgba(0,0,0,0.75)]"
                    >
                      <img
                        src={preview}
                        alt={`${labels.certOf} ${r.role}`}
                        width={1400}
                        height={990}
                        loading="lazy"
                        className="block h-auto w-full rounded-[2px]"
                      />
                    </a>
                    <a
                      href={r.cert}
                      target="_blank"
                      rel="noreferrer"
                      className="link-draw hit mt-3 mb-1 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-ink"
                    >
                      {labels.certPdf}
                      <svg viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M7 13l6-6M8 7h5v5" />
                      </svg>
                    </a>
                  </div>
                </div>
              </>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
