import { db } from "@/lib/db";
import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Portofolio";
// Dibuat saat diminta, bukan saat build: di server deploy database belum tentu bisa diakses ketika build berjalan
export const dynamic = "force-dynamic";

export default async function Image() {
  // Kalau database tidak bisa dibaca, gambar tetap jadi dengan teks umum
  const p = await db.profile.findFirst().catch(() => null);
  const loc = (p as { location?: string } | null)?.location;
  return ogImage({
    eyebrow: ["Portofolio", loc].filter(Boolean).join(" · "),
    title: p?.name ?? "Portofolio",
    lead: p?.headline,
    footer: p?.role ?? "",
    photoUrl: p?.photoUrl,
  });
}
