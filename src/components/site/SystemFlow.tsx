"use client";
import { motion } from "motion/react";

// Diagram khas hero: alur kerja Sistem Informasi dari kebutuhan sampai aplikasi.
const nodes = [
  { x: 24, y: 64, n: "01", t: "Kebutuhan", s: "Wawancara & observasi" },
  { x: 256, y: 64, n: "02", t: "Proses", s: "BPMN · Use case" },
  { x: 24, y: 268, n: "03", t: "Data", s: "ERD · Normalisasi" },
  { x: 256, y: 268, n: "04", t: "Aplikasi", s: "Dibangun & diuji", accent: true },
];
const W = 200;
const H = 132;
const paths = ["M224 130 H256", "M356 196 C356 236 124 228 124 268", "M224 334 H256"];

export default function SystemFlow() {
  return (
    <div className="rounded-[20px] border border-line bg-surface p-3 shadow-[0_1px_0_var(--line),0_30px_60px_-40px_rgba(0,0,0,0.25)]">
      <div className="flex items-center justify-between px-3 pt-1 pb-3">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
        </div>
        <span className="font-mono text-[11px] text-muted">alur-sistem.bpmn</span>
      </div>
      <svg viewBox="0 0 480 440" className="w-full" role="img" aria-label="Alur kerja: kebutuhan, proses, data, lalu aplikasi">
        <defs>
          <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="var(--line)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="480" height="440" rx="12" fill="url(#grid)" opacity="0.7" />

        {paths.map((d, i) => (
          <g key={d}>
            <path d={d} fill="none" stroke="var(--line)" strokeWidth="2" />
            <path
              d={d}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="flow-line"
              style={{ animationDelay: `${i * 0.6}s` }}
            />
          </g>
        ))}

        {nodes.map((nd, i) => (
          <motion.g
            key={nd.n}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 + i * 0.15, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <rect
              x={nd.x}
              y={nd.y}
              width={W}
              height={H}
              rx="14"
              fill={nd.accent ? "var(--accent)" : "var(--bg)"}
              stroke={nd.accent ? "var(--accent)" : "var(--line)"}
            />
            <text x={nd.x + 18} y={nd.y + 30} fontFamily="var(--font-geist-mono)" fontSize="11" fill={nd.accent ? "var(--accent-ink)" : "var(--muted)"} opacity="0.85">
              {nd.n}
            </text>
            <text x={nd.x + 18} y={nd.y + 78} fontFamily="var(--font-serif-display)" fontSize="30" fill={nd.accent ? "var(--accent-ink)" : "var(--ink)"}>
              {nd.t}
            </text>
            <text x={nd.x + 18} y={nd.y + 106} fontFamily="var(--font-geist)" fontSize="13" fill={nd.accent ? "var(--accent-ink)" : "var(--muted)"} opacity="0.9">
              {nd.s}
            </text>
            {nd.accent ? <circle cx={nd.x + W - 22} cy={nd.y + 26} r="5" fill="var(--accent-ink)" /> : null}
          </motion.g>
        ))}

        <g fontFamily="var(--font-geist-mono)" fontSize="11" fill="var(--muted)">
          <text x="24" y="432">user</text>
          <text x="456" y="432" textAnchor="end">deploy</text>
        </g>
      </svg>
    </div>
  );
}
