"use client";
import { useEffect, useState } from "react";

/*
  Properti ilustrasi untuk hero "meja kerja retro": kalender dinding, jendela kota,
  vas mawar, cangkir cokelat panas, stiker bintang & smiley.
  Semua warna diambil dari palet chocolate & rose (lihat globals.css, kelas .dk-*).
  Garis luar selalu cokelat pekat #3b2629 supaya terasa seperti ilustrasi tangan.
*/

const O = "#3b2629"; // garis luar

export function Star({ className = "", fill = "#e4b3b6" }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 1.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 8.7l7.1-.6L12 1.5Z" fill={fill} stroke={O} strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

export function Smiley({ className = "", fill = "#d3aa98" }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r="10.5" fill={fill} stroke={O} strokeWidth="1.4" />
      <ellipse cx="8.6" cy="9.6" rx="1.1" ry="1.7" fill={O} />
      <ellipse cx="15.4" cy="9.6" rx="1.1" ry="1.7" fill={O} />
      <path d="M6.8 13.6c1.4 3 8.9 3 10.4 0" fill="none" stroke={O} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* Kalender dinding: tanggal hari ini dilingkari. Tanggal dihitung di browser supaya selalu sesuai zona waktu pengunjung */
export function Calendar({ name, months, days }: { name: string; months: readonly string[]; days: readonly string[] }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  const y = now?.getFullYear();
  const m = now?.getMonth() ?? 0;
  const first = now ? new Date(y!, m, 1).getDay() : 0;
  const total = now ? new Date(y!, m + 1, 0).getDate() : 0;
  const cells = Array.from({ length: 35 }, (_, i) => {
    const d = i - first + 1;
    // Bulan yang butuh 6 baris: tanggal sisa ditumpuk di baris terakhir, seperti kalender cetak
    if (d < 1) return null;
    if (d <= total) return d;
    return null;
  });
  if (now && first + total > 35) {
    for (let d = 36 - first; d <= total; d++) cells[(d + first - 1) % 35] = d;
  }

  return (
    <div className="dk-calendar" aria-hidden>
      <div className="dk-cal-rings">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <div className="dk-cal-head">
        <span>{y ?? " "}</span>
        <span>{name}</span>
      </div>
      <div className="dk-cal-month">{now ? months[m] : " "}</div>
      <div className="dk-cal-grid">
        {days.map((d, i) => (
          <span key={`d${i}`} className={`dk-cal-day ${i === 0 ? "is-sun" : ""}`}>
            {d}
          </span>
        ))}
        {cells.map((d, i) => (
          <span key={i} className={`dk-cal-date ${i % 7 === 0 ? "is-sun" : ""} ${d && now && d === now.getDate() ? "is-today" : ""}`}>
            {d ?? ""}
          </span>
        ))}
      </div>
    </div>
  );
}

/* Jendela: langit siang rose di mode terang, langit malam berbintang di mode gelap */
export function CityWindow() {
  return (
    <svg viewBox="0 0 400 360" className="dk-window" preserveAspectRatio="xMinYMin slice" aria-hidden>
      <defs>
        <linearGradient id="dk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--dk-sky1)" />
          <stop offset="1" stopColor="var(--dk-sky2)" />
        </linearGradient>
        <clipPath id="dk-pane">
          <rect x="22" y="22" width="380" height="300" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="420" height="344" fill="var(--dk-frame)" stroke={O} strokeWidth="4" />
      <g clipPath="url(#dk-pane)">
        <rect x="22" y="22" width="380" height="300" fill="url(#dk-sky)" />
        <g className="dk-night">
          <circle cx="300" cy="78" r="22" fill="#f6e9e2" />
          <circle cx="311" cy="70" r="18" fill="var(--dk-sky1)" />
          {[
            [70, 60],
            [140, 40],
            [210, 92],
            [250, 50],
            [360, 120],
            [110, 120],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" fill="#f6e9e2" />
          ))}
        </g>
        <g className="dk-day dk-clouds" fill="#fdf6f2" stroke={O} strokeWidth="3">
          <path d="M60 110c-18 0-26-22-8-30 2-20 30-24 40-8 14-12 38-2 34 16 18 2 18 22 0 22Z" />
          <path d="M230 70c-14 0-20-18-6-24 2-16 24-19 32-6 11-10 30-2 27 13 14 2 14 17 0 17Z" />
        </g>
        {/* Siluet gedung */}
        <g stroke={O} strokeWidth="3">
          <rect x="40" y="200" width="70" height="140" fill="var(--dk-bldg1)" />
          <rect x="120" y="170" width="56" height="170" fill="var(--dk-bldg2)" />
          <rect x="188" y="225" width="82" height="120" fill="var(--dk-bldg1)" />
          <rect x="282" y="185" width="60" height="160" fill="var(--dk-bldg2)" />
          <rect x="350" y="240" width="60" height="110" fill="var(--dk-bldg1)" />
        </g>
        <g fill="var(--dk-lit)">
          {[52, 72, 92].flatMap((x) => [215, 240, 265, 290].map((y) => <rect key={`a${x}${y}`} x={x} y={y} width="10" height="12" />))}
          {[130, 152].flatMap((x) => [185, 212, 239, 266, 293].map((y) => <rect key={`b${x}${y}`} x={x} y={y} width="12" height="14" />))}
          {[200, 224, 248].flatMap((x) => [240, 266, 292].map((y) => <rect key={`c${x}${y}`} x={x} y={y} width="10" height="12" />))}
          {[294, 318].flatMap((x) => [200, 228, 256, 284].map((y) => <rect key={`d${x}${y}`} x={x} y={y} width="12" height="14" />))}
        </g>
      </g>
      {/* Kusen tengah dan ambang jendela */}
      <rect x="202" y="22" width="12" height="300" fill="var(--dk-frame)" stroke={O} strokeWidth="3" />
      <rect x="-10" y="322" width="430" height="26" fill="var(--dk-frame)" stroke={O} strokeWidth="4" />
    </svg>
  );
}

/* Vas kaca berisi mawar */
export function RoseVase() {
  return (
    <svg viewBox="0 0 140 320" className="h-full w-full" aria-hidden>
      {/* Batang & daun */}
      <g fill="none" stroke="#5d3d42" strokeWidth="4" strokeLinecap="round">
        <path d="M70 250C68 170 52 110 40 58" />
        <path d="M72 250C76 160 86 100 98 40" />
        <path d="M70 250C72 190 100 140 118 104" />
      </g>
      <g fill="#7d5548" stroke={O} strokeWidth="2.5">
        <path d="M52 132c-22-4-34-20-32-34 18 0 32 14 32 34Z" />
        <path d="M86 120c18-12 36-8 42 4-14 10-30 10-42-4Z" />
        <path d="M60 190c-18 4-32-4-36-16 14-6 30-2 36 16Z" />
      </g>
      {/* Bunga tulip */}
      {[
        [40, 56, 20, "#ac4e5c"],
        [98, 40, 22, "#e4b3b6"],
        [118, 102, 16, "#ac4e5c"],
      ].map(([x, y, r, c], i) => {
        const [X, Y, R] = [x as number, y as number, r as number];
        return (
          <g key={i} stroke={O} strokeWidth="3" strokeLinejoin="round">
            <path
              d={`M${X - R} ${Y - R * 0.7}Q${X - R} ${Y + R} ${X} ${Y + R}Q${X + R} ${Y + R} ${X + R} ${Y - R * 0.7}L${X + R * 0.45} ${Y - R * 0.15}L${X} ${Y - R * 0.95}L${X - R * 0.45} ${Y - R * 0.15}Z`}
              fill={c as string}
            />
            <path d={`M${X} ${Y - R * 0.3}Q${X - R * 0.15} ${Y + R * 0.4} ${X} ${Y + R}`} fill="none" strokeWidth="2" />
          </g>
        );
      })}
      {/* Botol kaca */}
      <path
        d="M54 150h32v22c0 10 30 20 30 46v84c0 10-8 14-16 14H40c-8 0-16-4-16-14v-84c0-26 30-36 30-46Z"
        fill="rgba(253,246,242,0.42)"
        stroke={O}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M27 236h86v66c0 8-6 12-14 12H41c-8 0-14-4-14-12Z" fill="rgba(228,179,182,0.65)" />
      <rect x="50" y="142" width="40" height="12" rx="3" fill="#ac4e5c" stroke={O} strokeWidth="3" />
      <rect x="30" y="246" width="80" height="34" fill="#fdf6f2" stroke={O} strokeWidth="2.5" />
      <path d="M70 272c-10-7-14-11-14-15a5 5 0 0 1 14-2 5 5 0 0 1 14 2c0 4-4 8-14 15Z" fill="#ac4e5c" stroke={O} strokeWidth="2" />
      <path d="M36 200v90" stroke="#fdf6f2" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

/* Cangkir cokelat panas dengan uap yang mengepul pelan */
export function CocoaMug() {
  return (
    <svg viewBox="0 0 150 160" className="h-full w-full overflow-visible" aria-hidden>
      <g className="dk-steam" fill="none" stroke="var(--dk-steam)" strokeWidth="4" strokeLinecap="round">
        <path d="M44 34c-10-10 10-16 0-28" />
        <path d="M66 30c-10-10 10-16 0-28" />
        <path d="M88 34c-10-10 10-16 0-28" />
      </g>
      <path d="M112 66c22 0 30 12 30 26s-10 28-32 28" fill="none" stroke={O} strokeWidth="14" strokeLinecap="round" />
      <path d="M112 66c22 0 30 12 30 26s-10 28-32 28" fill="none" stroke="#e4b3b6" strokeWidth="8" strokeLinecap="round" />
      <path d="M14 48h104v86c0 12-10 20-22 20H36c-12 0-22-8-22-20Z" fill="#fdf6f2" stroke={O} strokeWidth="3.5" />
      <ellipse cx="66" cy="48" rx="52" ry="10" fill="#5d3d42" stroke={O} strokeWidth="3.5" />
      <rect x="14" y="78" width="104" height="26" fill="#ac4e5c" stroke={O} strokeWidth="3" />
      <path d="M66 100c-9-6-12-10-12-13a4.5 4.5 0 0 1 12-2 4.5 4.5 0 0 1 12 2c0 3-3 7-12 13Z" fill="#fdf6f2" />
    </svg>
  );
}
