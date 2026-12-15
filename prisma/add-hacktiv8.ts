// Sertifikat Hacktiv8 (Maju Bareng AI): AI Productivity and AI API Integration for Developers, Agustus 2026
// Jalankan: npx tsx prisma/add-hacktiv8.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const url = "/certs/hacktiv8-ai-api-2026.pdf";
  const data = {
    title: "AI Productivity and AI API Integration for Developers",
    titleEn: "",
    issuer: "Hacktiv8 · Maju Bareng AI",
    year: "2026",
    url,
    order: 1,
  };
  const found = await db.certificate.findFirst({ where: { url } });
  if (found) await db.certificate.update({ where: { id: found.id }, data });
  else await db.certificate.create({ data });
}

main()
  .then(() => console.log("Sertifikat Hacktiv8 ditambahkan"))
  .finally(() => db.$disconnect());
