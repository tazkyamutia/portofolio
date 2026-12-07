import { db } from "@/lib/db";
import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Portofolio";
export const revalidate = 3600;

export default async function Image() {
  const p = await db.profile.findFirst();
  const loc = (p as { location?: string } | null)?.location;
  return ogImage({
    eyebrow: ["Portofolio", loc].filter(Boolean).join(" · "),
    title: p?.name ?? "Portofolio",
    lead: p?.headline,
    footer: p?.role ?? "",
    photoUrl: p?.photoUrl,
  });
}
