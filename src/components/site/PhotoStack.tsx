/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import { Smiley, Star } from "./DeskProps";

/*
  Foto di bagian Tentang sebagai tumpukan polaroid bergaya scrapbook, senada dengan meja di hero:
  foto formal di depan (berselotip, keterangan tulisan tangan), foto santai mengintip di belakang.
  Klik / ketuk = kedua polaroid bertukar tempat. Disorot = tumpukan sedikit membuka seperti kipas.
*/
export default function PhotoStack({
  formal,
  casual,
  alt,
  captions,
  note,
  swapLabel,
}: {
  formal: string;
  casual?: string;
  alt: string;
  captions: [string, string];
  note: string;
  swapLabel: string;
}) {
  const [front, setFront] = useState(0);
  const photos = [formal, casual].filter(Boolean) as string[];
  const canSwap = photos.length > 1;

  const polaroid = (i: number) => (
    <figure key={i} className={`pola ${i === front ? "is-front" : "is-back"}`} data-i={i}>
      <span aria-hidden className="pola-tape" />
      <span className="pola-photo">
        <img src={photos[i]} alt={i === 0 ? alt : `${alt} (${captions[1]})`} loading="lazy" />
      </span>
      <figcaption className="pola-cap">{captions[i]}</figcaption>
    </figure>
  );

  const stack = <>{photos.map((_, i) => polaroid(i))}</>;

  return (
    <div className="pola-wrap">
      {canSwap ? (
        <button type="button" className="pola-stack" onClick={() => setFront((f) => 1 - f)} aria-label={swapLabel}>
          {stack}
        </button>
      ) : (
        <div className="pola-stack">{stack}</div>
      )}
      <Star className="pola-star" fill="#e4b3b6" />
      <Smiley className="pola-smile" fill="#d3aa98" />
      {/* Catatan tangan dengan panah coretan menunjuk ke foto */}
      <p aria-hidden className="pola-note">
        {note}
        <svg viewBox="0 0 80 50" className="pola-arrow">
          <path d="M74 6C58 4 30 10 16 36" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M10 26l5 12 11-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </p>
    </div>
  );
}
