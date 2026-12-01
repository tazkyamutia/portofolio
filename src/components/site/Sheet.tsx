"use client";
import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useReducedSafe } from "./useReducedSafe";

/*
  Section yang masuk seperti lembaran kertas: datang dalam posisi miring
  (berporos di sudut kiri atas), lalu lurus saat mencapai atas layar,
  menumpuk di atas section sebelumnya.
*/
export default function Sheet({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 15%"] });
  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [7, 0]);
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60, 0]);

  return (
    <motion.section
      ref={ref}
      id={id}
      style={{ rotate, y }}
      className={`relative origin-top-left rounded-t-[28px] shadow-[0_-30px_60px_-30px_rgba(0,0,0,0.45)] ${className}`}
    >
      {children}
    </motion.section>
  );
}
