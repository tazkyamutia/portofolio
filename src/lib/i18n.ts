// Dua bahasa: Indonesia (default) dan Inggris.
// Teks antarmuka ada di kamus ini; isi CMS memakai kolom ...En (kosong = pakai versi Indonesia).
export type Lang = "id" | "en";
export const LANG_COOKIE = "lang";
export const isLang = (v: unknown): v is Lang => v === "id" || v === "en";

/** Ambil kolom terjemahan, misalnya pick(project, "summary", "en") -> project.summaryEn || project.summary */
export function pick<T extends object>(obj: T, key: keyof T & string, lang: Lang): string {
  const base = String(obj[key] ?? "");
  if (lang === "id") return base;
  const en = (obj as Record<string, unknown>)[`${key}En`];
  return typeof en === "string" && en.trim() ? en : base;
}

/** Salinan objek dengan semua kolom yang punya versi En sudah diganti sesuai bahasa */
export function localize<T extends object>(obj: T, lang: Lang): T {
  if (lang === "id") return obj;
  const out: Record<string, unknown> = { ...(obj as unknown as Record<string, unknown>) };
  for (const k of Object.keys(obj)) {
    if (k.endsWith("En")) continue;
    if (`${k}En` in obj) out[k] = pick(obj, k as keyof T & string, lang);
  }
  return out as T;
}

export const dict = {
  id: {
    nav: { work: "Proyek", experience: "Pengalaman", about: "Tentang", contact: "Kontak", cv: "Unduh CV", openMenu: "Buka menu", closeMenu: "Tutup menu", home: "ke beranda", skip: "Lewati ke konten", language: "Bahasa" },
    hero: { seeWork: "Lihat karya", sayHello: "Mulai percakapan", orbit: "Sistem Informasi", cv: "Unduh CV", skills: "Keahlian", pause: "Jeda pita keahlian", play: "Jalankan pita keahlian", badgeLink: "Lihat proyek", card: { title: "Kartu Mahasiswa", major: "Studi", based: "Domisili", status: "Status", active: "Aktif", back: "Di luar kelas", backCaption: "versi santai", found: "Menemukan kartu ini? Sapa saya di", flip: "Balik kartu mahasiswa", flipHint: "Klik untuk membalik", noPhoto: "Foto non formal menyusul" } },
    focus: { label: "Fokus", titleA: "Sistem yang baik dimulai dari", titleEm: "prosesnya.", titleB: "", list: "Bidang fokus", outputsLabel: "Hasil kerja", lead: "Empat hal yang saya pegang di setiap proyek, dari memahami masalah sampai antarmuka yang dipakai orang.", outputs: { "Analisis Sistem": ["Use case", "Peta proses (BPMN)", "Dokumen SRS"], "Perancangan Data": ["ERD", "Skema database", "Normalisasi"], "Pengembangan Web": ["Laravel", "React", "REST API"], "UI/UX": ["Wireframe", "Prototipe Figma", "Alur pengguna"] } as Record<string, string[]> },
    work: { label: "Proyek", titleA: "Dirancang.", titleEm: "Dibangun.", lead: "Dari pusat bantuan pelanggan sampai rantai pasok sorgum.", open: "Lihat studi kasus", visit: "Kunjungi situs", tech: "Teknologi", more: "Proyek lainnya" },
    exp: { label: "Pengalaman", title: "Di luar perkuliahan.", team: "Tim", teamHint: "Klik foto untuk detail", close: "Tutup", profileOf: "Profil" },
    about: { label: "Tentang", titleA: "Saya merancang", titleEm: "prosesnya,", titleB: "lalu membangun sistemnya.", spec: "Spec sheet", name: "Nama", major: "Studi", uni: "Universitas", location: "Domisili", now: "Sekarang", status: "Status", certs: "Sertifikat", photo: "Foto", interests: "Minat", interestList: ["Sistem Informasi", "Desain UI/UX", "Pengembangan Web", "Analisis Sistem", "Pengembangan produk digital"], skills: "Keahlian" },
    contact: { label: "Kontak", titleA: "Mari bangun", titleEm: "bersama.", lead: "Sedang merekrut, atau punya sistem yang perlu dibangun? Kirim email atau pesan lewat formulir.", name: "Nama", email: "Email", message: "Pesan", send: "Kirim pesan", sending: "Mengirim…", or: "Atau kirim pesan lewat formulir", elsewhere: "Profil lain", thanks: "Terima kasih.", thanksBody: "Pesan Anda sudah terkirim. Saya akan membalas lewat email.", errName: "Nama wajib diisi.", errEmail: "Alamat email belum valid.", errBody: "Pesan minimal 10 karakter." },
    project: { back: "Semua proyek", year: "Tahun", tech: "Teknologi", demo: "Buka demo", code: "Lihat kode", problem: "Masalah", role: "Peran saya", process: "Proses", result: "Hasil", next: "Proyek berikutnya", view: "Tampilan" },
  },
  en: {
    nav: { work: "Work", experience: "Experience", about: "About", contact: "Contact", cv: "Download CV", openMenu: "Open menu", closeMenu: "Close menu", home: "home", skip: "Skip to content", language: "Language" },
    hero: { seeWork: "See the work", sayHello: "Start a conversation", orbit: "Information Systems", cv: "Download CV", skills: "Skills", pause: "Pause skills ribbon", play: "Play skills ribbon", badgeLink: "See projects", card: { title: "Student ID", major: "Study", based: "Based in", status: "Status", active: "Active", back: "Off duty", backCaption: "off the clock", found: "Found this card? Say hi at", flip: "Flip the student card", flipHint: "Click to flip", noPhoto: "Casual photo coming soon" } },
    focus: { label: "Focus", titleA: "Good systems start with", titleEm: "the process.", titleB: "", list: "Focus areas", outputsLabel: "Deliverables", lead: "Four things I own on every project, from understanding the problem to the interface people use.", outputs: { "Systems analysis": ["Use cases", "Process maps (BPMN)", "SRS document"], "Data design": ["ERD", "Database schema", "Normalisation"], "Web development": ["Laravel", "React", "REST API"], "UI/UX": ["Wireframes", "Figma prototypes", "User flows"] } as Record<string, string[]> },
    work: { label: "Work", titleA: "Designed.", titleEm: "Built.", lead: "From a customer help centre to a sorghum supply chain.", open: "View case study", visit: "Visit site", tech: "Tech", more: "More work" },
    exp: { label: "Experience", title: "Beyond the classroom.", team: "Team", teamHint: "Click a photo for details", close: "Close", profileOf: "Profile of" },
    about: { label: "About", titleA: "I design", titleEm: "the process,", titleB: "then build the system.", spec: "Spec sheet", name: "Name", major: "Study", uni: "University", location: "Based", now: "Now", status: "Status", certs: "Certificates", photo: "Photo", interests: "Interests", interestList: ["Information Systems", "UI/UX design", "Web development", "Systems analysis", "Digital product development"], skills: "Skills" },
    contact: { label: "Contact", titleA: "Let's build", titleEm: "it together.", lead: "Hiring, or have a system that needs building? Send an email or use the form.", name: "Name", email: "Email", message: "Message", send: "Send message", sending: "Sending…", or: "Or send a message through the form", elsewhere: "Elsewhere", thanks: "Thank you.", thanksBody: "Your message has been sent. I'll reply by email.", errName: "Name is required.", errEmail: "Please enter a valid email address.", errBody: "Message must be at least 10 characters." },
    project: { back: "All projects", year: "Year", tech: "Tech", demo: "Open demo", code: "View code", problem: "The problem", role: "My role", process: "Process", result: "Outcome", next: "Next project", view: "Screenshot of" },
  },
} as const;

type Widen<T> = T extends string ? string : T extends readonly (infer U)[] ? readonly Widen<U>[] : { [K in keyof T]: Widen<T[K]> };
export type Dict = Widen<(typeof dict)["id"]>;
export const t = (lang: Lang): Dict => dict[lang] as Dict;
