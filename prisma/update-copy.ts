// Sekali jalan: perbarui teks hero agar lebih manusiawi, dan isi versi bahasa Inggris.
// Jalankan: npx tsx prisma/update-copy.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  await db.profile.update({
    where: { id: 1 },
    data: {
      role: "Mahasiswa Sistem Informasi",
      roleEn: "Information Systems student",
      status: "Sedang cari tempat magang",
      statusEn: "Looking for an internship",
      headline: "Saya suka merapikan proses yang berantakan jadi sistem yang enak dipakai.",
      headlineEn: "I like turning messy processes into systems people actually enjoy using.",
      intro: "Sekarang sedang menyelesaikan KroomCare, CRM untuk tugas akhir saya.",
      introEn: "Currently finishing KroomCare, a CRM for my final project.",
      bio: "Paling senang kalau bisa membantu tim pindah dari spreadsheet yang berantakan ke sistem yang jelas siapa mengerjakan apa.",
      bioEn: "I'm happiest when I can help a team move from a messy spreadsheet to a system where it's clear who does what.",
      majorEn: "Information Systems",
      nowEn: "Finishing my final project, KroomCare",
      locationEn: "Indonesia",
    },
  });

  const focus: Record<number, [string, string]> = {
    1: ["Systems analysis", "Interviews, BPMN, use cases and requirement documents."],
    2: ["Data design", "ERDs, normalisation and database schemas that can grow."],
    3: ["Web development", "Full-stack apps with Next.js, APIs and admin dashboards."],
    4: ["UI/UX", "Wireframes, prototypes and interfaces people understand quickly."],
  };
  for (const [id, [titleEn, descriptionEn]] of Object.entries(focus)) {
    await db.focusArea.updateMany({ where: { id: Number(id) }, data: { titleEn, descriptionEn } });
  }

  const projects: Record<string, [string, string]> = {
    kroomcare: [
      "AI-assisted CRM · Final project",
      "A CRM that keeps customer data, interaction history and follow-ups in one place, with AI features that help the team reply faster.",
    ],
    "micro-e-commerce": [
      "Online store for small businesses · PKM",
      "A simple online store so small business owners can manage products, orders and payments from one dashboard.",
    ],
    "micro-cms": ["Content management system", "A lightweight CMS for writing, editing and publishing content without touching code."],
    "undangan-digital": ["Web-based wedding invitation", "A web invitation with event details, a location map and RSVP for guests."],
  };
  for (const [slug, [subtitleEn, summaryEn]] of Object.entries(projects)) {
    await db.project.updateMany({ where: { slug }, data: { subtitleEn, summaryEn } });
  }

  const cats: Record<string, string> = { Analisis: "Analysis", Pengembangan: "Development", Tools: "Tools" };
  for (const [category, categoryEn] of Object.entries(cats)) {
    await db.skill.updateMany({ where: { category }, data: { categoryEn } });
  }

  const kinds: Record<string, string> = {
    Kompetisi: "Competition",
    Organisasi: "Organisation",
    Magang: "Internship",
    Kepanitiaan: "Committee",
    Kerja: "Work",
  };
  for (const [kind, kindEn] of Object.entries(kinds)) {
    await db.experience.updateMany({ where: { kind }, data: { kindEn } });
  }
  await db.experience.updateMany({ where: { title: "Ketua Tim PKM" }, data: { titleEn: "PKM team lead" } });

  console.log("Teks diperbarui.");
}

main().finally(() => db.$disconnect());
