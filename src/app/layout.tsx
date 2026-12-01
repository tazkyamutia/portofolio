import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Mono, Manrope } from "next/font/google";
import { db } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { localize } from "@/lib/i18n";
import "./globals.css";

// Teks: Manrope. Judul: Cormorant Garamond. Label: DM Mono.
// Nama variabel CSS dipertahankan agar komponen lain tidak perlu diubah.
const geist = Manrope({ subsets: ["latin"], variable: "--font-geist" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-geist-mono" });
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif-display",
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const raw = await db.profile.findFirst();
  const p = raw ? localize(raw, lang) : null;
  const name = p?.name ?? "Portofolio";
  return {
    title: { default: `${name} · ${p?.role ?? ""}`, template: `%s · ${name}` },
    description: p?.intro,
    openGraph: { title: name, description: p?.intro, type: "website" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body className={`${geist.variable} ${mono.variable} ${serif.variable}`}>{children}</body>
    </html>
  );
}
