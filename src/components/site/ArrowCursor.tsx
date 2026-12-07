"use client";
import { useEffect, useRef, useState } from "react";

/*
  Kursor panah berlapis: segitiga rose di belakang, lapisan gading, dan segitiga rose kecil di depan.
  Di atas tautan/tombol dua lapisan depan "melipat" ke dalam sehingga panah terasa menekan.
  Mengikuti pointer langsung (tanpa jeda) lewat transform, tanpa render ulang React.
  Hanya aktif di perangkat bermouse.
*/
const ARROW = "M31.13 31.16L16.17 24.22L16 24.15L15.83 24.22L0.87 31.16L16 0.89L31.13 31.16Z";
const INNER = "M24.72 25.12L16.18 20.87L16 20.79L15.82 20.87L7.28 25.12L16 7.31L24.72 25.12Z";

export default function ArrowCursor() {
  const [enabled, setEnabled] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cute-cursor");
    let x = -100;
    let y = -100;
    let shown = false;

    const place = (s = 1) => {
      if (root.current) root.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      shown = true;
      place();
      const hot = !!(e.target as Element | null)?.closest("a, button, [role='button'], label, summary, select");
      root.current?.classList.toggle("is-hot", hot);
      // Di kolom isian, panah kustom disembunyikan supaya kursor teks bawaan terlihat jelas
      const field = !!(e.target as Element | null)?.closest("input, textarea, [contenteditable='true']");
      root.current?.classList.toggle("is-field", field);
    };
    const leave = () => {
      shown = false;
      place(0);
    };
    // Efek klik: empat siku bidik (seperti fokus kamera) yang merapat ke titik klik lalu memudar
    const burst = (cx: number, cy: number) => {
      const b = document.createElement("div");
      b.className = "click-burst";
      b.setAttribute("aria-hidden", "true");
      b.style.left = `${cx}px`;
      b.style.top = `${cy}px`;
      b.innerHTML =
        '<span class="cb-b cb-tl"></span><span class="cb-b cb-tr"></span><span class="cb-b cb-bl"></span><span class="cb-b cb-br"></span>';
      document.body.appendChild(b);
      window.setTimeout(() => b.remove(), 700);
    };
    const down = (e: PointerEvent) => {
      root.current?.classList.add("is-down");
      if (e.button === 0) burst(e.clientX, e.clientY);
    };
    const up = () => root.current?.classList.remove("is-down");

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    document.documentElement.addEventListener("pointerenter", () => shown && place());
    place(0);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cute-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <div ref={root} aria-hidden className="arrow-cursor">
      <svg viewBox="0 0 32 32" width="26" height="26">
        <path className="ac-back" d={ARROW} />
        <path className="ac-mid" d={ARROW} />
        <path className="ac-front" d={INNER} />
      </svg>
    </div>
  );
}
