"use client";
import { useEffect, useState } from "react";

// Membaca "kurangi animasi" setelah mount, sehingga server dan client merender sama.
export function useReducedSafe() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, []);
  return reduce;
}
