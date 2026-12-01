// Data awal. Semua isi di sini bisa diubah dari dashboard /admin.
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  await db.$transaction([
    db.profile.deleteMany(),
    db.focusArea.deleteMany(),
    db.project.deleteMany(),
    db.experience.deleteMany(),
    db.skill.deleteMany(),
    db.certificate.deleteMany(),
  ]);

  await db.profile.create({
    data: {
      id: 1,
      name: "Tazkya Mutia",
      role: "Mahasiswa Sistem Informasi",
      roleEn: "Information Systems student",
      headline: "Saya suka merapikan proses yang berantakan jadi sistem yang enak dipakai.",
      headlineEn: "I like turning messy processes into systems people actually enjoy using.",
      intro: "Sekarang sedang menyelesaikan KroomCare, CRM untuk tugas akhir saya.",
      introEn: "Currently finishing KroomCare, a CRM for my final project.",
      bio: "Paling senang kalau bisa membantu tim pindah dari spreadsheet yang berantakan ke sistem yang jelas siapa mengerjakan apa.",
      location: "Indonesia",
      university: "",
      major: "Sistem Informasi",
      status: "Sedang cari tempat magang",
      statusEn: "Looking for an internship",
      now: "Menyelesaikan tugas akhir KroomCare",
      email: "",
      linkedin: "https://www.linkedin.com/",
      github: "https://github.com/",
      instagram: "",
    },
  });

  await db.focusArea.createMany({
    data: [
      { order: 1, title: "Analisis Sistem", description: "Wawancara kebutuhan, BPMN, use case, dan dokumen spesifikasi." },
      { order: 2, title: "Perancangan Data", description: "ERD, normalisasi, dan skema database yang siap tumbuh." },
      { order: 3, title: "Pengembangan Web", description: "Aplikasi full-stack dengan Next.js, API, dan dashboard admin." },
      { order: 4, title: "UI/UX", description: "Wireframe, prototipe, dan antarmuka yang mudah dipahami pengguna." },
    ],
  });

  await db.project.createMany({
    data: [
      {
        order: 1,
        slug: "kroomcare",
        title: "KroomCare",
        subtitle: "CRM berbantuan AI · Tugas Akhir",
        summary:
          "Sistem CRM yang mengelola data pelanggan, riwayat interaksi, dan tindak lanjut, dengan fitur AI untuk membantu tim merespons lebih cepat.",
        problem: "",
        role: "",
        process: "",
        result: "",
        tech: "Next.js, TypeScript, PostgreSQL, AI API",
        year: "2026",
      },
      {
        order: 2,
        slug: "micro-e-commerce",
        title: "Micro E-Commerce",
        subtitle: "Toko online untuk UMKM · PKM",
        summary: "Platform toko online sederhana agar pelaku UMKM bisa mengelola produk, pesanan, dan pembayaran dari satu dashboard.",
        tech: "Next.js, Tailwind CSS, Database",
        year: "2025",
      },
      {
        order: 3,
        slug: "micro-cms",
        title: "Micro CMS",
        subtitle: "Sistem manajemen konten",
        summary: "CMS ringan untuk membuat, mengedit, dan menerbitkan konten tanpa menyentuh kode.",
        tech: "TypeScript, REST API, Database",
        year: "2025",
      },
      {
        order: 4,
        slug: "undangan-digital",
        title: "Undangan Digital",
        subtitle: "Undangan pernikahan berbasis web",
        summary: "Undangan web dengan detail acara, peta lokasi, dan konfirmasi kehadiran tamu.",
        tech: "HTML, CSS, JavaScript",
        year: "2025",
        featured: false,
      },
    ],
  });

  await db.experience.createMany({
    data: [
      { order: 1, title: "Ketua Tim PKM", org: "Program Kreativitas Mahasiswa", kind: "Kompetisi", period: "2025", description: "Memimpin tim membangun micro e-commerce untuk UMKM. Ubah sesuai pengalaman Anda." },
      { order: 2, title: "Anggota Divisi", org: "Himpunan Mahasiswa Sistem Informasi", kind: "Organisasi", period: "2024 – 2025", description: "Contoh entri. Ganti atau hapus dari dashboard." },
    ],
  });

  const skills: [string, string][] = [
    ["Analisis", "Requirement gathering"], ["Analisis", "BPMN"], ["Analisis", "UML & Use Case"], ["Analisis", "ERD"],
    ["Pengembangan", "Next.js"], ["Pengembangan", "TypeScript"], ["Pengembangan", "Tailwind CSS"], ["Pengembangan", "PostgreSQL"],
    ["Tools", "Figma"], ["Tools", "Git & GitHub"], ["Tools", "Notion"], ["Tools", "Excel"],
  ];
  await db.skill.createMany({ data: skills.map(([category, name], i) => ({ category, name, order: i })) });

  await db.certificate.createMany({
    data: [{ order: 1, title: "Contoh Sertifikat", issuer: "Nama Penerbit", year: "2025", url: "" }],
  });
}

main().finally(() => db.$disconnect());
