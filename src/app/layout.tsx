import type { Metadata } from "next";
import { Caveat, Cormorant_Garamond, DM_Mono, Manrope, Silkscreen, VT323 } from "next/font/google";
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
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif-display",
});
// Tulisan tangan untuk kartu portofolio bergaya scrapbook
const script = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-caveat" });
// Huruf piksel untuk layar monitor retro di hero
const pixel = Silkscreen({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-pixel" });
const term = VT323({ subsets: ["latin"], weight: "400", variable: "--font-term" });

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const raw = await db.profile.findFirst();
  const p = raw ? localize(raw, lang) : null;
  const name = p?.name ?? "Portofolio";
  return {
    // Alamat situs asli dipakai untuk membuat URL gambar pratinjau yang lengkap (wajib di LinkedIn/WhatsApp)
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title: { default: `${name} · ${p?.role ?? ""}`, template: `%s · ${name}` },
    description: p?.intro,
    openGraph: { title: name, description: p?.intro, type: "website", locale: lang === "en" ? "en_US" : "id_ID", siteName: name },
    twitter: { card: "summary_large_image", title: name, description: p?.intro },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body className={`${geist.variable} ${mono.variable} ${serif.variable} ${script.variable} ${pixel.variable} ${term.variable}`}>{children}</body>
    </html>
  );
}
