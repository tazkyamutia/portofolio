// Ekspor isi web (tanpa tabel Message / pesan pengunjung) ke prisma/content.json.
// Dibaca lewat SQL langsung supaya SEMUA kolom ikut (termasuk yang belum dikenal Prisma client lama,
// seperti peran praktikum dan riwayat pendidikan).
// Setiap ekspor memberi nomor versi baru; server menyalin ulang isi web bila versinya lebih baru.
// Jalankan setiap kali isi lewat admin lokal berubah: npm run db:export
import { PrismaClient } from "@prisma/client";
import { writeFileSync } from "node:fs";

const db = new PrismaClient();
export const TABLES = ["Profile", "FocusArea", "Project", "Experience", "Skill", "Certificate"];

// Nilai disimpan persis seperti di SQLite: boolean jadi 0/1, tanggal jadi milidetik
const plain = (v: unknown) => (v instanceof Date ? v.getTime() : typeof v === "boolean" ? (v ? 1 : 0) : typeof v === "bigint" ? Number(v) : v);

async function main() {
  const tables: Record<string, Record<string, unknown>[]> = {};
  for (const t of TABLES) {
    const rows = await db.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT * FROM "${t}" ORDER BY id`);
    tables[t] = rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, plain(v)])));
  }
  writeFileSync("prisma/content.json", JSON.stringify({ version: Date.now(), tables }, null, 2) + "\n");
  console.log(Object.entries(tables).map(([k, v]) => `${k}: ${v.length}`).join(", "));
}

main().finally(() => db.$disconnect());
