/*
  Logo monogram TM: tiang huruf T sekaligus menjadi kaki kiri huruf M,
  dan titik rose di lembah M adalah "simpul", seperti node dalam diagram alur sistem.
  Garis memakai currentColor, titik memakai warna aksen.
*/
export const MARK_PATHS = {
  t: "M4 9H18M11 9V31",
  m: "M11 9L21 25L31 9V31",
  dot: { cx: 21, cy: 25, r: 3 },
};

export default function LogoMark({ className = "", strokeWidth = 2.6 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" transform="translate(-0.5 -2)">
        <path d={MARK_PATHS.t} className="logo-t" />
        <path d={MARK_PATHS.m} className="logo-m" />
        <circle {...MARK_PATHS.dot} fill="var(--accent)" stroke="none" className="logo-dot" />
      </g>
    </svg>
  );
}
