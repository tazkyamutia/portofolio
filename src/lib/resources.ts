// Konfigurasi CMS: satu tempat untuk mendefinisikan koleksi yang bisa dikelola.
export type FieldType = "text" | "textarea" | "image" | "url" | "number" | "boolean";
export type Field = { name: string; label: string; type: FieldType; required?: boolean; help?: string };
export type Resource = {
  key: string;
  model: "project" | "experience" | "skill" | "certificate" | "focusArea";
  label: string;
  singular: string;
  columns: string[];
  fields: Field[];
};

export const resources: Resource[] = [
  {
    key: "proyek",
    model: "project",
    label: "Proyek",
    singular: "proyek",
    columns: ["title", "subtitle", "year", "published"],
    fields: [
      { name: "title", label: "Judul", type: "text", required: true },
      { name: "slug", label: "Slug URL", type: "text", required: true, help: "Huruf kecil dan tanda hubung, mis. kroomcare" },
      { name: "subtitle", label: "Subjudul", type: "text", required: true, help: "Jenis proyek · konteks, mis. CRM berbantuan AI · Tugas Akhir" },
      { name: "subtitleEn", label: "Subjudul (EN)", type: "text", help: "Versi bahasa Inggris. Kosongkan untuk memakai versi Indonesia" },
      { name: "summary", label: "Ringkasan", type: "textarea", required: true },
      { name: "summaryEn", label: "Ringkasan (EN)", type: "textarea" },
      { name: "problem", label: "Masalah", type: "textarea" },
      { name: "problemEn", label: "Masalah (EN)", type: "textarea" },
      { name: "role", label: "Peran saya", type: "textarea" },
      { name: "roleEn", label: "Peran saya (EN)", type: "textarea" },
      { name: "process", label: "Proses", type: "textarea" },
      { name: "processEn", label: "Proses (EN)", type: "textarea" },
      { name: "result", label: "Hasil", type: "textarea" },
      { name: "resultEn", label: "Hasil (EN)", type: "textarea" },
      { name: "tech", label: "Teknologi", type: "text", help: "Pisahkan dengan koma" },
      { name: "coverUrl", label: "Gambar utama", type: "image", help: "Screenshot aplikasi, rasio 16:10 paling pas" },
      { name: "demoUrl", label: "Link demo", type: "url" },
      { name: "repoUrl", label: "Link repository", type: "url" },
      { name: "year", label: "Tahun", type: "text" },
      { name: "order", label: "Urutan", type: "number" },
      { name: "featured", label: "Tampilkan sebagai unggulan", type: "boolean" },
      { name: "published", label: "Terbitkan", type: "boolean" },
    ],
  },
  {
    key: "pengalaman",
    model: "experience",
    label: "Pengalaman",
    singular: "pengalaman",
    columns: ["title", "org", "kind", "period"],
    fields: [
      { name: "title", label: "Posisi", type: "text", required: true },
      { name: "titleEn", label: "Posisi (EN)", type: "text" },
      { name: "org", label: "Organisasi / perusahaan", type: "text", required: true },
      { name: "logoUrl", label: "Logo organisasi", type: "image", help: "PNG berlatar transparan paling bagus. Kosongkan untuk memakai inisial" },
      { name: "team", label: "Anggota tim", type: "textarea", help: "Satu orang per baris: Nama | Peran | URL foto | Instagram | LinkedIn | Web. Tautan boleh dikosongkan" },
      { name: "roles", label: "Beberapa peran (opsional)", type: "textarea", help: "Kalau punya lebih dari satu peran di organisasi ini. Satu per baris: Peran | Periode | Keterangan | PDF sertifikat (opsional, mis. /certs/nama.pdf, taruh gambar pratinjau .webp bernama sama di folder yang sama). Terbaru di atas" },
      { name: "rolesEn", label: "Beberapa peran (EN)", type: "textarea", help: "Same format: Role | Period | Note | Certificate PDF" },
      { name: "kind", label: "Jenis", type: "text", help: "Magang, Organisasi, Kepanitiaan, Kompetisi, Kerja" },
      { name: "kindEn", label: "Jenis (EN)", type: "text", help: "Internship, Organisation, Committee, Competition, Work" },
      { name: "period", label: "Periode", type: "text", required: true, help: "mis. Jan 2025 – Jun 2025" },
      { name: "periodEn", label: "Periode (EN)", type: "text", help: "mis. Jan 2025 – Jun 2025" },
      { name: "description", label: "Deskripsi", type: "textarea" },
      { name: "descriptionEn", label: "Deskripsi (EN)", type: "textarea" },
      { name: "order", label: "Urutan", type: "number" },
    ],
  },
  {
    key: "keahlian",
    model: "skill",
    label: "Keahlian",
    singular: "keahlian",
    columns: ["name", "category", "order"],
    fields: [
      { name: "name", label: "Nama", type: "text", required: true },
      { name: "category", label: "Kategori", type: "text", required: true, help: "mis. Analisis, Pengembangan, Tools" },
      { name: "categoryEn", label: "Kategori (EN)", type: "text", help: "mis. Analysis, Development, Tools" },
      { name: "order", label: "Urutan", type: "number" },
    ],
  },
  {
    key: "fokus",
    model: "focusArea",
    label: "Bidang Fokus",
    singular: "bidang fokus",
    columns: ["title", "order"],
    fields: [
      { name: "title", label: "Judul", type: "text", required: true },
      { name: "titleEn", label: "Judul (EN)", type: "text" },
      { name: "description", label: "Deskripsi", type: "textarea", required: true },
      { name: "descriptionEn", label: "Deskripsi (EN)", type: "textarea" },
      { name: "order", label: "Urutan", type: "number" },
    ],
  },
  {
    key: "sertifikat",
    model: "certificate",
    label: "Sertifikat",
    singular: "sertifikat",
    columns: ["title", "issuer", "year"],
    fields: [
      { name: "title", label: "Nama sertifikat", type: "text", required: true },
      { name: "titleEn", label: "Nama sertifikat (EN)", type: "text" },
      { name: "issuer", label: "Penerbit", type: "text", required: true },
      { name: "year", label: "Tahun", type: "text" },
      { name: "url", label: "Link kredensial", type: "url" },
      { name: "order", label: "Urutan", type: "number" },
    ],
  },
];

export const profileFields: Field[] = [
  { name: "name", label: "Nama lengkap", type: "text", required: true },
  { name: "role", label: "Peran / posisi", type: "text", required: true },
  { name: "roleEn", label: "Peran / posisi (EN)", type: "text" },
  { name: "headline", label: "Headline hero", type: "text", required: true },
  { name: "headlineEn", label: "Headline hero (EN)", type: "text" },
  { name: "intro", label: "Intro singkat", type: "textarea", required: true },
  { name: "introEn", label: "Intro singkat (EN)", type: "textarea" },
  { name: "bio", label: "Tentang saya", type: "textarea", required: true },
  { name: "bioEn", label: "Tentang saya (EN)", type: "textarea" },
  { name: "photoUrl", label: "Foto profil (formal)", type: "image", help: "Tampil di depan kartu mahasiswa dan di bagian Tentang" },
  { name: "photoCasualUrl", label: "Foto non formal", type: "image", help: "Tampil di sisi belakang kartu mahasiswa (klik kartu untuk membalik)" },
  { name: "cvUrl", label: "File CV (PDF)", type: "image", help: "Unggah PDF atau tempel link Google Drive" },
  { name: "university", label: "Universitas", type: "text" },
  { name: "education", label: "Riwayat pendidikan", type: "textarea", help: "Satu per baris, terbaru di atas: Institusi | Program | Program (EN) | Tahun. Contoh: Telkom University | D3 Sistem Informasi | Diploma of Information Systems | 2024 – 2027" },
  { name: "major", label: "Program studi", type: "text" },
  { name: "majorEn", label: "Program studi (EN)", type: "text" },
  { name: "location", label: "Domisili", type: "text" },
  { name: "locationEn", label: "Domisili (EN)", type: "text" },
  { name: "status", label: "Status", type: "text" },
  { name: "statusEn", label: "Status (EN)", type: "text" },
  { name: "now", label: "Sedang mengerjakan", type: "text" },
  { name: "nowEn", label: "Sedang mengerjakan (EN)", type: "text" },
  { name: "email", label: "Email", type: "text" },
  { name: "linkedin", label: "LinkedIn", type: "url" },
  { name: "github", label: "GitHub", type: "url" },
  { name: "instagram", label: "Instagram", type: "url" },
];

export const getResource = (key: string) => resources.find((r) => r.key === key);
