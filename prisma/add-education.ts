import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
// Kolom baru ditambah lewat SQL mentah karena Prisma client belum bisa di-generate ulang selagi dev server jalan
async function main() {
  const cols = await db.$queryRawUnsafe<{ name: string }[]>(`PRAGMA table_info(Profile)`);
  if (!cols.some((c) => c.name === "education")) {
    await db.$executeRawUnsafe(`ALTER TABLE Profile ADD COLUMN education TEXT NOT NULL DEFAULT ''`);
  }
  const education = [
    "Telkom University | D3 Sistem Informasi | Diploma of Information Systems | 2024 – 2027",
    "MAN 11 Jakarta | Madrasah Aliyah (setara SMA) | Islamic senior high school | 2021 – 2024",
  ].join("\n");
  await db.$executeRawUnsafe(
    `UPDATE Profile SET education = ?, university = ?, major = ?, majorEn = ?, role = ?, roleEn = ?, bio = ?, bioEn = ? WHERE id = 1`,
    education,
    "Telkom University",
    "D3 Sistem Informasi",
    "Diploma of Information Systems",
    "Mahasiswa D3 Sistem Informasi",
    "Information Systems diploma student",
    "Saya kuliah D3 Sistem Informasi di Telkom University dan paling sering membawa proyek dari analisis kebutuhan sampai aplikasi webnya berjalan. Di Kroombox, saya juga mengurus kerja sama dengan kolaborator.",
    "I'm studying for a Diploma in Information Systems at Telkom University and spend most of my time taking projects from requirements to a working web app. At Kroombox I also look after our collaborator partnerships."
  );
  console.log(await db.$queryRawUnsafe(`SELECT role, roleEn, education FROM Profile`));
}
main().finally(() => db.$disconnect());
