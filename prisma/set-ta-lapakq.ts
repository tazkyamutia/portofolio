// Tugas akhir yang benar: Kroombox LapakQ (Modul Komunitas), bukan KroomCare.
// Label TA dipindah dari KroomCare ke LapakQ, LapakQ ditampilkan paling depan, profil ikut diperbarui.
// Jalankan: npx tsx prisma/set-ta-lapakq.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  await db.project.updateMany({
    where: { slug: "lapakq" },
    data: {
      subtitle: "Modul komunitas layanan micro-shop SaaS · Tugas akhir",
      subtitleEn: "Community module for a micro-shop SaaS · Final project",
      summary:
        "Tugas akhir saya: Kroombox LapakQ (Modul Komunitas). LapakQ adalah layanan micro-shop SaaS untuk UMKM, dan modul ini menambahkan portal interaksi, kurasi produk, serta asisten belanja berbasis agentic AI.",
      summaryEn:
        "My final project: Kroombox LapakQ (Community Module). LapakQ is a micro-shop SaaS for small businesses, and this module adds an interaction portal, product curation and an agentic AI shopping assistant.",
      // Detail lama dari versi PKM dikosongkan; isi lewat admin
      tech: "",
      year: "2026",
      published: true,
      featured: true,
      order: 0,
    },
  });

  await db.project.updateMany({
    where: { slug: "kroomcare" },
    data: {
      subtitle: "Pusat bantuan dan forum komunitas Kroombox",
      subtitleEn: "Help centre and community forum for Kroombox",
      summary:
        "Pusat bantuan dan forum komunitas untuk pengguna Kroombox. Pengguna membuka tiket, melaporkan kendala, dan berdiskusi di forum, ditambah sistem poin dan hadiah. Dikerjakan full-stack.",
      summaryEn:
        "Help centre and community forum for Kroombox users. People open support tickets, report problems and talk to each other in the forum, with points and rewards on top. Built full-stack.",
    },
  });

  const p = await db.profile.findFirst();
  if (p) {
    await db.profile.update({
      where: { id: p.id },
      data: {
        intro: p.intro.replace(
          "Sekarang sedang menyelesaikan KroomCare.",
          "Sekarang sedang menyelesaikan tugas akhir di LapakQ, modul komunitas untuk layanan micro-shop Kroombox.",
        ),
        introEn: p.introEn.replace(
          "Currently finishing KroomCare.",
          "Currently finishing my final project on LapakQ, the community module of Kroombox's micro-shop service.",
        ),
        now: "Menyelesaikan tugas akhir LapakQ dan mengurus kolaborasi Kroombox",
        nowEn: "Finishing my LapakQ final project and running partnerships at Kroombox",
      },
    });
  }
}

main()
  .then(() => console.log("Selesai: TA dipindah ke LapakQ"))
  .finally(() => db.$disconnect());
