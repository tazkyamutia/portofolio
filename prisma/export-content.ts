// Ekspor isi web (tanpa tabel Message / pesan pengunjung) ke prisma/content.json,
// supaya server baru bisa mengisi databasenya sendiri tanpa mengunggah dev.db.
// Jalankan setiap kali isi lewat admin lokal berubah: npx tsx prisma/export-content.ts
import { PrismaClient } from "@prisma/client";
import { writeFileSync } from "node:fs";

const db = new PrismaClient();

async function main() {
  const content = {
    profile: await db.profile.findMany({ orderBy: { id: "asc" } }),
    focusArea: await db.focusArea.findMany({ orderBy: { id: "asc" } }),
    project: await db.project.findMany({ orderBy: { id: "asc" } }),
    experience: await db.experience.findMany({ orderBy: { id: "asc" } }),
    skill: await db.skill.findMany({ orderBy: { id: "asc" } }),
    certificate: await db.certificate.findMany({ orderBy: { id: "asc" } }),
  };
  writeFileSync("prisma/content.json", JSON.stringify(content, null, 2) + "\n");
  console.log(Object.entries(content).map(([k, v]) => `${k}: ${v.length}`).join(", "));
}

main().finally(() => db.$disconnect());
