// Peran di Kroombox: hanya Head Collaboration Officer (entri CMO lama dihapus).
// Jalankan: npx tsx prisma/update-role.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const head = {
    title: "Head Collaboration Officer",
    titleEn: "Head Collaboration Officer",
    org: "Kroombox",
    kind: "Startup",
    kindEn: "Startup",
    period: "Sekarang",
    periodEn: "Now",
    description: "Saya mengurus kerja sama Kroombox dengan dua kolaboratornya, Uni Inside dan JagoAI.",
    logoUrl: "/logos/kroombox.png",
    descriptionEn: "I manage Kroombox's partnerships with its two collaborators, Uni Inside and JagoAI.",
    order: 0,
  };
  const cmo = await db.experience.findFirst({ where: { org: "Kroombox", title: "Chief Marketing Officer" } });
  if (cmo) await db.experience.delete({ where: { id: cmo.id } });
  const existing = await db.experience.findFirst({ where: { org: "Kroombox", title: head.title } });
  if (existing) await db.experience.update({ where: { id: existing.id }, data: head });
  else await db.experience.create({ data: head });

  await db.profile.update({
    where: { id: 1 },
    data: {
      now: "Head Collaboration Officer di Kroombox, sambil menyelesaikan KroomCare",
      nowEn: "Head Collaboration Officer at Kroombox, while finishing KroomCare",
    },
  });
  console.log("Peran Kroombox diperbarui.");
}

main().finally(() => db.$disconnect());
