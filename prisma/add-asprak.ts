import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const org = "Fakultas Ilmu Terapan, Telkom University";

/*
  Asisten praktikum & koordinator dalam satu kartu, perannya dirinci di kolom roles
  (satu per baris: Peran | Periode | Keterangan | PDF sertifikat, terbaru di atas).
  Kolom roles ditulis lewat SQL langsung karena Prisma Client mungkin belum di-generate ulang.
*/
const roles = [
  "Koordinator Asisten Praktikum · User Experience | Feb 2026 – Sekarang | Mengoordinasikan asisten praktikum mata kuliah User Experience (GCK1HAB3) sekaligus mendampingi mahasiswa di kelas. | /certs/asprak-ux-2026.pdf",
  "Asisten Praktikum · Pemrograman Web | 2025/2026 Genap | Mendampingi mahasiswa di praktikum Pemrograman Web (GCK1JAB3). | /certs/asprak-pemweb-2026.pdf",
  "Asisten Praktikum · Sistem Informasi Manajemen | Sep 2025 – Jan 2026 | Praktikum Sistem Informasi Manajemen (GCK1DAB3), termasuk materi Customer Relationship Management (CRM). | /certs/asprak-sim-2025.pdf",
].join("\n");
const rolesEn = [
  "Practicum Assistant Coordinator · User Experience | Feb 2026 – Now | Coordinating the practicum assistants for the User Experience course (GCK1HAB3) while guiding students in class. | /certs/asprak-ux-2026.pdf",
  "Practicum Assistant · Web Programming | Even semester 2025/2026 | Guiding students in the Web Programming practicum (GCK1JAB3). | /certs/asprak-pemweb-2026.pdf",
  "Practicum Assistant · Management Information Systems | Sep 2025 – Jan 2026 | Management Information Systems practicum (GCK1DAB3), including Customer Relationship Management (CRM). | /certs/asprak-sim-2025.pdf",
].join("\n");

async function main() {
  await db.experience.deleteMany({ where: { org } });
  const e = await db.experience.create({
    data: {
      org,
      title: "Asisten Praktikum & Koordinator",
      titleEn: "Practicum Assistant & Coordinator",
      logoUrl: "/logos/fit-telkom.png",
      kind: "Akademik",
      kindEn: "Academic",
      period: "Sep 2025 – Sekarang",
      periodEn: "Sep 2025 – Now",
      order: 1,
      description: "Tiga peran praktikum di Fakultas Ilmu Terapan, dari asisten sampai koordinator.",
      descriptionEn: "Three practicum roles at the School of Applied Science, from assistant to coordinator.",
    },
  });
  await db.$executeRawUnsafe("UPDATE Experience SET roles = ?, rolesEn = ? WHERE id = ?", roles, rolesEn, e.id);
  await db.experience.updateMany({ where: { org: "Korps Protokoler Mahasiswa Universitas Telkom" }, data: { order: 2 } });
  console.log(await db.$queryRawUnsafe("SELECT id, title, period, `order`, length(roles) AS roles FROM Experience ORDER BY `order`"));
}
main().finally(() => db.$disconnect());
