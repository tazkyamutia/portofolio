// Sakralin (undangan pernikahan digital) menggantikan entri lama "Undangan Digital".
// Jalankan: npx tsx prisma/add-sakralin.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const data = {
    slug: "sakralin",
    title: "Sakralin",
    subtitle: "Undangan pernikahan digital",
    subtitleEn: "Digital wedding invitations",
    summary:
      "Layanan undangan pernikahan digital: pasangan memilih desain dari katalog, mengisi acara, lalu membagikan link personal untuk setiap tamu, lengkap dengan hitung mundur, konfirmasi kehadiran, dan amplop digital tanpa potongan. Tanpa iklan.",
    summaryEn:
      "A digital wedding invitation service: couples pick a design from the catalogue, fill in their events and share a personal link with every guest, complete with a countdown, RSVP and a digital gift envelope with no cut taken. No ads.",
    role: "Full-stack developer. Saya membangun antarmuka web undangan dan katalog desainnya, serta API backend untuk data acara, tamu, dan konfirmasi kehadiran.",
    roleEn: "Full-stack developer. I built the invitation web interface and design catalogue, plus the backend API for events, guests and RSVPs.",
    tech: "React, Node.js",
    year: "2026",
    demoUrl: "https://sakralin.kroombox.com/",
    coverUrl: "",
    published: true,
    featured: true,
    order: 3,
  };
  const old = await db.project.findFirst({ where: { slug: { in: ["sakralin", "undangan-digital"] } } });
  if (old) await db.project.update({ where: { id: old.id }, data });
  else await db.project.create({ data });
}

main()
  .then(() => console.log("Proyek Sakralin ditambahkan"))
  .finally(() => db.$disconnect());
