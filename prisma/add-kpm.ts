import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  await db.$executeRawUnsafe(`DELETE FROM Experience WHERE org = ?`, "Korps Protokoler Mahasiswa Universitas Telkom");
  await db.experience.create({
    data: {
      title: "Young Protocol Officer",
      titleEn: "Young Protocol Officer",
      org: "Korps Protokoler Mahasiswa Universitas Telkom",
      kind: "Organisasi",
      kindEn: "Organization",
      period: "Okt 2025 – Sekarang",
      periodEn: "Oct 2025 – Now",
      logoUrl: "/logos/kpm-telkom.png",
      order: 1,
      description:
        "Baru dilantik sebagai Young Protocol Officer di UKM Korps Protokoler Mahasiswa Telkom University. Di sini saya mengasah public speaking, protokol acara, koordinasi, dan komunikasi sambil ikut menyukseskan acara formal kampus.",
      descriptionEn:
        "Recently inaugurated as a Young Protocol Officer at Telkom University's Student Protocol Corps. I'm building public speaking, event protocol, coordination and communication skills while helping formal campus events run smoothly.",
    },
  });
  console.log(await db.experience.findMany({ select: { id: true, org: true, order: true } }));
}
main().finally(() => db.$disconnect());
