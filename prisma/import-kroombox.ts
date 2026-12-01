// Sekali jalan: isi CMS dengan data dari kartu profil di kroombox.com/team.
// Jalankan: npx tsx prisma/import-kroombox.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  // ---------- Profil & tautan ----------
  await db.profile.update({
    where: { id: 1 },
    data: {
      name: "Tazkya Mutia Ramadhan",
      email: "tazkyamr34@gmail.com",
      linkedin: "https://www.linkedin.com/in/tazkya-mutia-ramadhan-01978b325/",
      github: "https://github.com/tazkyamutia",
      instagram: "https://www.instagram.com/tazkyaamr_/",
      photoUrl: "https://kroombox.com/images/team/tazkya-mutia-ramadhan.webp",
      now: "CMO di Kroombox, sambil menyelesaikan KroomCare",
      nowEn: "CMO at Kroombox, while finishing KroomCare",
      location: "Bandung",
      locationEn: "Bandung, Indonesia",
    },
  });

  // ---------- Pengalaman: CMO Kroombox ----------
  const cmo = {
    title: "Chief Marketing Officer",
    titleEn: "Chief Marketing Officer",
    org: "Kroombox",
    kind: "Startup",
    kindEn: "Startup",
    period: "Sekarang",
    periodEn: "Now",
    description:
      "Bersama Alya, saya memegang pemasaran Kroombox. Kami merancang kampanye dan konten, lalu menjaga hubungan dengan komunitas penggunanya.",
    descriptionEn: "Together with Alya I run marketing at Kroombox. We plan the campaigns and content and look after the user community.",
    order: 0,
  };
  const existing = await db.experience.findFirst({ where: { org: "Kroombox" } });
  if (existing) await db.experience.update({ where: { id: existing.id }, data: cmo });
  else await db.experience.create({ data: cmo });

  // ---------- Proyek ----------
  await db.project.update({
    where: { slug: "kroomcare" },
    data: {
      subtitle: "Customer support & forum komunitas Kroombox · Tugas Akhir",
      subtitleEn: "Customer support & community forum for Kroombox · Final project",
      summary:
        "Tempat pengguna Kroombox minta bantuan, melaporkan kendala, dan saling bertanya di forum komunitas. Ada Support Center, tiket, poin, dan hadiah.",
      summaryEn:
        "Where Kroombox users ask for help, report problems and talk to each other in a community forum. It has a support centre, tickets, points and rewards.",
      role: "Full-stack developer. Saya merancang arsitektur sistemnya, membangun antarmuka web, dan menulis logika backend untuk alur tiket.",
      roleEn: "Full-stack developer. I designed the system architecture, built the web interface and wrote the backend logic for the ticket flow.",
      demoUrl: "https://kroomcare.kroombox.com/",
      tech: "",
      order: 1,
    },
  });

  const newProjects = [
    {
      slug: "sorgum-scm",
      title: "Sorgum SCM",
      subtitle: "Rantai pasok sorgum dari lahan ke konsumen",
      subtitleEn: "Sorghum supply chain, from field to customer",
      summary:
        "Platform yang menghubungkan proses pertanian sorgum dari panen sampai ke konsumen, termasuk pemantauan panen, legalitas Halal dan P-IRT, alat tani, dan logistik.",
      summaryEn:
        "A platform that follows sorghum from harvest to customer, covering harvest tracking, Halal and P-IRT permits, farm equipment and logistics.",
      role: "Front-end developer. Saya membangun antarmuka yang responsif dan menghubungkannya dengan API backend.",
      roleEn: "Front-end developer. I built the responsive interface and connected it to the backend API.",
      demoUrl: "https://scm.livinglabs.id/",
      order: 3,
    },
    {
      slug: "hallo-warga",
      title: "Hallo Warga",
      subtitle: "Surat digital dan pendataan warga tingkat RT",
      subtitleEn: "Digital letters and resident records for neighbourhoods",
      summary: "Aplikasi agar warga bisa mengajukan surat secara daring dan pengurus RT bisa mengelola data warga dengan lebih cepat.",
      summaryEn: "An app that lets residents request letters online and helps neighbourhood officials manage resident data faster.",
      role: "Tim dokumentasi dan pengujian. Saya menyusun buku panduan pengguna, merancang skenario uji, dan menjalankan uji fungsional sebelum peluncuran.",
      roleEn: "Documentation and testing. I wrote the user manual, designed the test scenarios and ran functional tests before launch.",
      demoUrl: "", // https://hallowarga.com/ dikosongkan sementara: situs sedang diretas (30 Nov 2026)
      order: 4,
    },
    {
      slug: "madingembira",
      title: "MadinGembira",
      subtitle: "Belajar agama Islam yang interaktif untuk anak",
      subtitleEn: "Interactive Islamic learning for children",
      summary: "Website belajar untuk anak: Iqro, hafalan doa, kisah nabi, Juz Amma, tajwid, dan permainan edukatif.",
      summaryEn: "A learning site for children with Iqro, daily prayers, stories of the prophets, Juz Amma, tajwid and educational games.",
      role: "Dokumentasi. Saya mencatat dan menyusun informasi pengembangan website.",
      roleEn: "Documentation. I recorded and organised information about the site's development.",
      demoUrl: "https://madingembira.islamiapp.org/",
      order: 5,
    },
  ];
  for (const p of newProjects) {
    await db.project.upsert({ where: { slug: p.slug }, update: p, create: { ...p, featured: true, published: true } });
  }
  await db.project.updateMany({ where: { slug: "micro-cms" }, data: { order: 6 } });
  await db.project.updateMany({ where: { slug: "sorgum-scm" }, data: { order: 2 } });
  await db.project.updateMany({ where: { slug: "micro-e-commerce" }, data: { order: 3 } });
  await db.project.updateMany({ where: { slug: "undangan-digital" }, data: { order: 7 } });

  // ---------- Keahlian (dari kartu profil Kroombox) ----------
  const skills: [string, string, string[]][] = [
    // Keahlian marketing sengaja tidak ditampilkan untuk saat ini
    ["Pengembangan", "Development", ["Laravel", "PHP", "MySQL", "Python", "React", "Node.js"]],
    ["Desain", "Design", ["Figma", "Canva"]],
  ];
  await db.skill.deleteMany();
  let order = 0;
  for (const [category, categoryEn, names] of skills) {
    for (const name of names) await db.skill.create({ data: { name, category, categoryEn, order: order++ } });
  }

  console.log("Data Kroombox masuk.");
}

main().finally(() => db.$disconnect());
