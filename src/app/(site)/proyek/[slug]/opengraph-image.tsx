import { db } from "@/lib/db";
import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Studi kasus proyek";
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, me] = await Promise.all([db.project.findUnique({ where: { slug } }), db.profile.findFirst()]);
  const tech = (p?.tech ?? "").split(/[,\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 3);
  return ogImage({
    eyebrow: ["Studi kasus", p?.year].filter(Boolean).join(" · "),
    title: p?.title ?? "Proyek",
    lead: p?.subtitle,
    footer: [me?.name, ...tech].filter(Boolean).join(" · "),
  });
}
