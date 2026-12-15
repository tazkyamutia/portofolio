import { db } from "@/lib/db";
import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Studi kasus proyek";
// Dibuat saat diminta, bukan saat build (database belum tentu bisa diakses ketika build)
export const dynamic = "force-dynamic";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, me] = await Promise.all([db.project.findUnique({ where: { slug } }).catch(() => null),
    db.profile.findFirst().catch(() => null),
  ]);
  const tech = (p?.tech ?? "").split(/[,\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 3);
  return ogImage({
    eyebrow: ["Studi kasus", p?.year].filter(Boolean).join(" · "),
    title: p?.title ?? "Proyek",
    lead: p?.subtitle,
    footer: [me?.name, ...tech].filter(Boolean).join(" · "),
  });
}
