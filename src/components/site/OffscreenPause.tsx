"use client";
import { useEffect } from "react";

/*
  Hemat baterai dan CPU di HP: animasi yang berulang terus (aurora, kontur berputar, marquee, titik berdenyut)
  dijeda selama bagiannya tidak terlihat di layar, lalu jalan lagi begitu bagian itu masuk layar.
*/
export default function OffscreenPause() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("main section, footer");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting)),
      { rootMargin: "200px 0px" }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);
  return null;
}
