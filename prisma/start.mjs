// Dipakai oleh "npm start" di server.
// 1. DATABASE_URL bawaan: file SQLite prisma/prod.db (bisa diganti lewat Environment Variables)
// 2. Kalau tabel belum ada, dibuat dari prisma/schema.sql (tidak butuh Prisma CLI)
// 3. Isi web (profil, fokus, proyek, pengalaman, keahlian, sertifikat) disalin dari prisma/content.json
//    bila database masih kosong ATAU content.json punya versi lebih baru dari yang terakhir dipasang.
//    Tabel Message (pesan dari formulir kontak) tidak pernah disentuh.
//    Artinya: content.json dari GitHub adalah sumber isi web; ubah isi di lokal, jalankan
//    "npm run db:export", lalu push. Perubahan lewat admin di server akan tertimpa versi berikutnya.
// 4. Menjalankan "next start".
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
process.env.DATABASE_URL ||= "file:./prod.db";

async function prepare() {
  const { PrismaClient } = createRequire(import.meta.url)("@prisma/client");
  const db = new PrismaClient();
  try {
    const has = async (name) =>
      (await db.$queryRawUnsafe(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`, name)).length > 0;

    if (!(await has("Profile"))) {
      const sql = readFileSync(path.join(here, "schema.sql"), "utf8").replace(/^--.*$/gm, "");
      for (const stmt of sql.split(";").map((s) => s.trim()).filter(Boolean)) await db.$executeRawUnsafe(stmt);
      console.log("[db] Tabel dibuat");
    }
    await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "_ContentVersion" ("v" INTEGER NOT NULL)`);

    const content = JSON.parse(readFileSync(path.join(here, "content.json"), "utf8"));
    const want = Number(content.version ?? 0);
    const got = Number((await db.$queryRawUnsafe(`SELECT MAX(v) AS v FROM "_ContentVersion"`))[0]?.v ?? 0);
    const empty = Number((await db.$queryRawUnsafe(`SELECT COUNT(*) AS n FROM "Profile"`))[0]?.n ?? 0) === 0;
    if (!empty && got >= want) return;

    // Hanya kolom yang memang ada di tabel server yang diisi
    const statements = [];
    for (const [table, rows] of Object.entries(content.tables ?? {})) {
      const cols = new Set((await db.$queryRawUnsafe(`PRAGMA table_info("${table}")`)).map((c) => c.name));
      statements.push(db.$executeRawUnsafe(`DELETE FROM "${table}"`));
      for (const row of rows) {
        const keys = Object.keys(row).filter((k) => cols.has(k));
        const sql = `INSERT INTO "${table}" (${keys.map((k) => `"${k}"`).join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`;
        statements.push(db.$executeRawUnsafe(sql, ...keys.map((k) => row[k])));
      }
    }
    statements.push(db.$executeRawUnsafe(`DELETE FROM "_ContentVersion"`));
    statements.push(db.$executeRawUnsafe(`INSERT INTO "_ContentVersion" ("v") VALUES (?)`, want));
    await db.$transaction(statements);
    console.log(`[db] Isi web dipasang dari content.json (versi ${want})`);
  } finally {
    await db.$disconnect();
  }
}

try {
  await prepare();
} catch (e) {
  // Tetap jalankan web; error-nya terlihat di log aplikasi
  console.error("[db] Gagal menyiapkan database:", e?.message ?? e);
}

const next = path.join(root, "node_modules", "next", "dist", "bin", "next");
const child = spawn(process.execPath, [next, "start", ...process.argv.slice(2)], { stdio: "inherit", env: process.env, cwd: root });
child.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => child.kill(sig));
