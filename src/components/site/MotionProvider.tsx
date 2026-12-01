"use client";
import { MotionConfig } from "motion/react";

// Menghormati preferensi "kurangi animasi" pengguna tanpa hydration mismatch.
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
