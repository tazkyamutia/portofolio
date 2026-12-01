// Struktur organisasi Kroombox (mulai dari CEO) untuk kartu pengalaman.
// Format tiap baris: Nama | Peran | URL foto | Instagram | LinkedIn | Web
// Foto dan tautan sosial dari kroombox.com/team.
// Jalankan: npx tsx prisma/team-kroombox.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const base = "https://kroombox.com";
const web = `${base}/team`;
const team = [
  ["Andi Ahmad Nurmadani", "Chief Executive Officer", `${base}/images/team/andi-ahmad-nurmadani.webp`, "https://instagram.com/andiahmadnurmadani", "https://linkedin.com/in/andiahmadnurmadani"],
  ["Muhammad Bagus Burhan", "Chief Dev Ops", `${base}/images/team/muhammad-bagus-burhan.webp`, "", ""],
  ["Muhammad Faisal Rahman", "Head AI Operations & Service Delivery", `${base}/images/team/muhammad-faisal-rahman-2.webp`, "https://www.instagram.com/paysalr", "https://www.linkedin.com/in/m-faisal-r/"],
  ["Rafi Abi Assyarif", "Head Software Development", `${base}/images/team/rafi-abi-assyarif-2.webp`, "", ""],
  ["Rafi Khairan Putra", "Head Security Operations Center", `${base}/images/team/rafi-khairan-putra.webp`, "", ""],
  ["Amelia Waruwu", "Head Finance & Asset", `${base}/images/team/amelia-waruwu.webp`, "https://www.instagram.com/a.waruwu_", "https://www.linkedin.com/in/amelia-waruwu-490706209"],
  ["Alya Permata Nur Fajri", "Head Marketing", `${base}/uploads/team/485fcd19b6b3f72a7d0fa1a7.webp`, "https://www.instagram.com/alyypf", "https://www.linkedin.com/in/alya-permata-nur-fajri-a04066333/"],
  ["Tazkya Mutia Ramadhan", "Head Collaboration Officer", `${base}/images/team/tazkya-mutia-ramadhan.webp`, "https://www.instagram.com/tazkyaamr_", "https://www.linkedin.com/in/tazkya-mutia-ramadhan-01978b325/"],
]
  .map((r) => [...r, web].join(" | "))
  .join("\n");

async function main() {
  // Lewat SQL langsung supaya tetap jalan walau Prisma Client belum di-generate ulang
  const n = await db.$executeRawUnsafe(`UPDATE Experience SET team = ? WHERE org = 'Kroombox'`, team);
  console.log("Tim Kroombox diperbarui:", n);
}

main().finally(() => db.$disconnect());
