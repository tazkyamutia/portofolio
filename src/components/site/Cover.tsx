"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

/*
  Gambar proyek, urutan prioritas:
  1. Gambar yang diunggah lewat CMS (src)
  2. Screenshot otomatis dari URL demo (shot = slug proyek)
  3. Sampul tipografis, juga tampil sebagai latar selagi screenshot dimuat atau bila gagal
*/
export default function Cover({
  src,
  shot,
  title,
  className = "",
}: {
  src?: string;
  shot?: string;
  title: string;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (src) {
    return <img src={src} alt={`Tampilan ${title}`} className={`h-full w-full object-cover ${className}`} />;
  }

  return (
    <div className="relative h-full w-full">
      <div className="relative grid h-full w-full place-items-center overflow-hidden bg-accent-soft" aria-hidden>
        <svg className="absolute inset-0 h-full w-full opacity-60" preserveAspectRatio="none">
          <defs>
            <pattern id={`g-${title.length}`} width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M28 0H0V28" fill="none" stroke="var(--accent)" strokeOpacity="0.15" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#g-${title.length})`} />
        </svg>
        <span className="relative font-serif font-semibold text-[clamp(1.75rem,4vw,3.25rem)] italic text-accent">{title}</span>
      </div>
      {shot && !failed ? (
        <img
          src={`/api/shot/${shot}`}
          alt={`Tampilan ${title}`}
          loading="lazy"
          // Gambar dari cache bisa selesai dimuat sebelum React memasang onLoad; cek langsung saat elemen terpasang
          ref={(el) => {
            if (el?.complete && el.naturalWidth > 0) setLoaded(true);
          }}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
        />
      ) : null}
    </div>
  );
}
