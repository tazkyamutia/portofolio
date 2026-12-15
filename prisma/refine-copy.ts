// Copy portofolio: kalimat pendek, konkret, orang pertama. Apa yang dibuat, untuk siapa, dan bagian mana yang saya kerjakan.
// Jalankan: npx tsx prisma/refine-copy.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  await db.profile.update({
    where: { id: 1 },
    data: {
      headline: "Analis sistem dan web developer.",
      headlineEn: "Systems analyst and web developer.",
      intro:
        "Saya Tazkya, tinggal di Bandung. Saya memetakan kebutuhan, merancang datanya, lalu membangun aplikasi webnya, dari ide awal sampai siap dipakai. Sekarang sedang menyelesaikan KroomCare.",
      introEn:
        "I'm Tazkya, based in Bandung. I map out the requirements, design the data and build the web app on top, from first idea to something people use. Currently finishing KroomCare.",
      bio: "Saya kuliah Sistem Informasi dan paling sering membawa proyek dari analisis kebutuhan sampai aplikasi webnya berjalan. Di Kroombox, saya juga mengurus kerja sama dengan kolaborator.",
      bioEn:
        "I study Information Systems and spend most of my time taking projects from requirements to a working web app. At Kroombox I also look after our collaborator partnerships.",
      status: "Terbuka untuk kerja dan proyek freelance",
      statusEn: "Open to work and freelance projects",
      now: "Menyelesaikan KroomCare dan mengurus kolaborasi Kroombox",
      nowEn: "Finishing KroomCare and running partnerships at Kroombox",
    },
  });

  const focus: Record<string, { description: string; descriptionEn: string }> = {
    "Analisis Sistem": {
      description: "Kebutuhan pengguna, alur proses, dan dokumen spesifikasi.",
      descriptionEn: "User requirements, process flows and spec documents.",
    },
    "Perancangan Data": {
      description: "Struktur database dan relasi di antaranya.",
      descriptionEn: "Database structures and the relations between them.",
    },
    "Pengembangan Web": {
      description: "Aplikasi web dan dashboard admin di belakangnya.",
      descriptionEn: "Web apps and the admin dashboards behind them.",
    },
    "UI/UX": {
      description: "Wireframe, prototipe, dan antarmuka yang jelas.",
      descriptionEn: "Wireframes, prototypes and clear interfaces.",
    },
  };
  for (const [title, data] of Object.entries(focus)) await db.focusArea.updateMany({ where: { title }, data });

  // Micro CMS tidak ditampilkan lagi; Micro E-Commerce sekarang memakai nama aslinya, LapakQ
  await db.project.deleteMany({ where: { slug: "micro-cms" } });
  await db.project.updateMany({ where: { slug: "micro-e-commerce" }, data: { slug: "lapakq", title: "LapakQ" } });
  // Proyek yang situsnya belum bisa diakses disembunyikan dulu (bisa ditampilkan lagi lewat CMS)
  // Catatan: LapakQ sekarang proyek tugas akhir dan ditampilkan; lihat prisma/set-ta-lapakq.ts (jalankan setelah skrip ini)
  await db.project.updateMany({ where: { slug: { in: ["lapakq", "hallo-warga", "undangan-digital"] } }, data: { published: false } });

  const projects: Record<string, Record<string, string>> = {
    kroomcare: {
      subtitle: "Pusat bantuan dan forum komunitas · Tugas akhir",
      subtitleEn: "Help centre and community forum · Final project",
      summary:
        "Pusat bantuan dan forum komunitas untuk pengguna Kroombox. Pengguna membuka tiket, melaporkan kendala, dan berdiskusi di forum, ditambah sistem poin dan hadiah. Tugas akhir saya, dikerjakan full-stack.",
      summaryEn:
        "Help centre and community forum for Kroombox users. People open support tickets, report problems and talk to each other in the forum, with points and rewards on top. My final project, built full-stack.",
      problem: "",
      process: "",
      result: "",
      role: "Full-stack developer. Saya merancang arsitekturnya, membangun antarmuka web, dan menulis logika backend untuk alur tiket.",
      roleEn: "Full-stack developer. I designed the architecture, built the web interface and wrote the backend logic for the ticket flow.",
    },
    "sorgum-scm": {
      subtitle: "Rantai pasok sorgum",
      subtitleEn: "Sorghum supply chain",
      summary:
        "Mencatat perjalanan sorgum KWT Melati dari lahan sampai kemasan: panen, produksi olahan, sertifikat Halal dan P-IRT, peralatan, dan biaya logistik. Saya membangun antarmukanya dan menghubungkannya ke API.",
      summaryEn:
        "Tracks sorghum for the KWT Melati farming group from field to package: harvests, processed products, Halal and P-IRT certificates, equipment and logistics costs. I built the front end and wired it to the API.",
      role: "Front-end developer. Saya membangun antarmuka yang responsif dan menghubungkannya ke API backend.",
      roleEn: "Front-end developer. I built the responsive interface and connected it to the backend API.",
    },
    lapakq: {
      subtitle: "Toko online UMKM · PKM",
      subtitleEn: "Online shop for small businesses · PKM",
      summary: "Toko online untuk UMKM. Pemilik usaha mengatur produk, pesanan, dan pembayaran dari satu dashboard. Dibuat untuk PKM.",
      summaryEn: "An online shop for small businesses. Owners manage products, orders and payments from one dashboard. Built for PKM.",
    },
    "hallo-warga": {
      subtitle: "Layanan surat dan data warga",
      subtitleEn: "Letters and resident records",
      summary:
        "Warga mengajukan surat RT secara daring, pengurus mengelola data warga di satu tempat. Saya menyusun panduan pengguna dan menjalankan uji fungsional sebelum rilis.",
      summaryEn:
        "Residents request neighbourhood letters online and officials keep resident records in one place. I wrote the user guide and ran the functional tests before launch.",
      role: "Dokumentasi dan pengujian. Saya menyusun panduan pengguna, merancang skenario uji, dan menjalankan uji fungsional sebelum rilis.",
      roleEn: "Documentation and testing. I wrote the user guide, designed the test scenarios and ran the functional tests before launch.",
    },
    madingembira: {
      subtitle: "Belajar agama untuk anak",
      subtitleEn: "Islamic learning for kids",
      summary: "Belajar agama untuk anak: Iqro, doa harian, kisah nabi, Juz Amma, tajwid, dan permainan. Saya mengurus dokumentasi pengembangannya.",
      summaryEn: "Islamic learning for kids: Iqro, daily prayers, stories of the prophets, Juz Amma, tajwid and games. I handled the development documentation.",
      role: "Dokumentasi. Saya mencatat dan menyusun dokumentasi pengembangan website.",
      roleEn: "Documentation. I recorded and organised the development documentation.",
    },
    "undangan-digital": {
      subtitle: "Undangan pernikahan di web",
      subtitleEn: "Wedding invitation on the web",
      summary: "Undangan pernikahan di web, lengkap dengan detail acara, peta lokasi, dan konfirmasi kehadiran.",
      summaryEn: "A wedding invitation on the web, with event details, a map and RSVP.",
    },
  };
  for (const [slug, data] of Object.entries(projects)) await db.project.updateMany({ where: { slug }, data });

  await db.experience.updateMany({
    where: { org: "Kroombox", title: "Head Collaboration Officer" },
    data: {
      description: "Saya mengurus kerja sama Kroombox dengan dua kolaboratornya, Uni Inside dan JagoAI.",
      descriptionEn: "I look after Kroombox's partnerships with its two collaborators, Uni Inside and JagoAI.",
    },
  });

  console.log("Copy diperbarui.");
}

main().finally(() => db.$disconnect());
