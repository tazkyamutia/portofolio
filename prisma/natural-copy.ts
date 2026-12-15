// Teks bahasa Indonesia ditulis ulang supaya lebih natural, seperti ditulis sendiri.
// Kolom yang belum dikenal Prisma client lama (roles) diubah lewat SQL langsung.
// Jalankan: npx tsx prisma/natural-copy.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const profile = {
  intro:
    "Halo, saya Tazkya dari Bandung. Saya biasa mulai dari memahami kebutuhan pengguna, menyusun datanya, lalu membangun aplikasi webnya sampai benar-benar bisa dipakai. Sekarang lagi menyelesaikan tugas akhir di LapakQ, tepatnya di modul komunitasnya.",
  bio: "Saya kuliah di D3 Sistem Informasi, Telkom University. Di kebanyakan proyek, saya ikut dari tahap analisis kebutuhan sampai aplikasinya jalan. Di luar kuliah, saya juga mengurus kerja sama Kroombox dengan para mitranya.",
};

const focus: Record<string, string> = {
  "Analisis Sistem": "Memahami kebutuhan pengguna, memetakan alur proses, dan menulis dokumen spesifikasinya.",
  "Perancangan Data": "Merancang struktur database dan hubungan antartabelnya.",
  "Pengembangan Web": "Membangun aplikasi web beserta dashboard admin-nya.",
  "UI/UX": "Wireframe, prototipe, dan tampilan yang mudah dipakai.",
};

const projects: Record<string, { subtitle?: string; summary?: string; role?: string }> = {
  kroomcare: {
    summary:
      "Tempat pengguna Kroombox minta bantuan dan saling berdiskusi. Pengguna bisa membuat tiket, melaporkan kendala, dan ngobrol di forum. Ada juga sistem poin dan hadiah supaya komunitasnya tetap aktif.",
    role: "Full-stack developer. Saya menyusun arsitekturnya, mengerjakan tampilan web, dan menulis logika backend untuk alur tiket.",
  },
  lapakq: {
    subtitle: "Modul komunitas untuk toko online UMKM · Tugas akhir",
    summary:
      "Proyek tugas akhir saya di Kroombox. LapakQ membantu UMKM punya toko online sendiri, dan saya mengerjakan modul komunitasnya: portal interaksi, kurasi produk, dan asisten belanja berbasis agentic AI.",
  },
  sakralin: {
    summary:
      "Undangan pernikahan digital tanpa iklan. Pasangan tinggal pilih desain dari katalog, isi detail acara, lalu kirim link khusus ke tiap tamu. Di dalamnya ada hitung mundur, konfirmasi kehadiran, dan amplop digital yang masuk utuh.",
    role: "Full-stack developer. Saya mengerjakan tampilan undangan dan katalog desainnya, juga API untuk data acara, tamu, dan konfirmasi kehadiran.",
  },
  "sorgum-scm": {
    summary:
      "Aplikasi untuk mencatat perjalanan sorgum milik KWT Melati, mulai dari panen, pengolahan, sertifikat Halal dan P-IRT, sampai biaya pengiriman. Saya mengerjakan tampilannya dan menyambungkannya ke API.",
    role: "Front-end developer. Saya membuat tampilan yang responsif dan menyambungkannya ke API backend.",
  },
  "hallo-warga": {
    summary:
      "Warga bisa mengurus surat RT secara online, dan pengurus bisa mengelola data warga tanpa repot. Saya menulis panduan penggunaannya dan menguji fiturnya sebelum dirilis.",
    role: "Dokumentasi dan pengujian. Saya menulis panduan pengguna, menyusun skenario uji, dan mengetes setiap fitur sebelum rilis.",
  },
  madingembira: {
    summary:
      "Aplikasi belajar agama untuk anak. Isinya Iqro, doa harian, kisah nabi, Juz Amma, tajwid, dan permainan. Saya mengurus dokumentasi pengembangannya.",
    role: "Dokumentasi. Saya mencatat dan merapikan dokumentasi selama website ini dikembangkan.",
  },
};

const experience: Record<string, { description: string; roles?: string }> = {
  Kroombox: { description: "Saya mengurus kerja sama Kroombox dengan dua mitranya, Uni Inside dan JagoAI." },
  "Korps Protokoler Mahasiswa Universitas Telkom": {
    description:
      "Sejak Oktober 2025 saya jadi Young Protocol Officer di UKM Korps Protokoler Mahasiswa. Di sini saya belajar public speaking, tata acara, dan koordinasi tim lewat acara-acara resmi kampus.",
  },
  "Fakultas Ilmu Terapan, Telkom University": {
    description: "Dua kali jadi asisten praktikum di Fakultas Ilmu Terapan, lalu dipercaya jadi koordinator.",
    roles: [
      "Koordinator Asisten Praktikum · User Experience | Feb 2026 – Sekarang | Mengatur para asisten praktikum User Experience (GCK1HAB3) dan tetap ikut mendampingi mahasiswa di kelas. | /certs/asprak-ux-2026.pdf",
      "Asisten Praktikum · Pemrograman Web | 2025/2026 Genap | Mendampingi mahasiswa di praktikum Pemrograman Web (GCK1JAB3). | /certs/asprak-pemweb-2026.pdf",
      "Asisten Praktikum · Sistem Informasi Manajemen | Sep 2025 – Jan 2026 | Mendampingi praktikum Sistem Informasi Manajemen (GCK1DAB3), salah satunya materi Customer Relationship Management (CRM). | /certs/asprak-sim-2025.pdf",
    ].join("\n"),
  },
};

async function main() {
  const p = await db.profile.findFirst();
  if (p) await db.profile.update({ where: { id: p.id }, data: profile });
  for (const [title, description] of Object.entries(focus)) await db.focusArea.updateMany({ where: { title }, data: { description } });
  for (const [slug, data] of Object.entries(projects)) await db.project.updateMany({ where: { slug }, data });
  for (const [org, { description, roles }] of Object.entries(experience)) {
    await db.experience.updateMany({ where: { org }, data: { description } });
    if (roles) await db.$executeRawUnsafe(`UPDATE Experience SET roles = ? WHERE org = ?`, roles, org);
  }
}

main()
  .then(() => console.log("Teks Indonesia diperbarui"))
  .finally(() => db.$disconnect());
