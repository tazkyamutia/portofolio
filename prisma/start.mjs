// Dipakai oleh "npm start" di server.
// 1. DATABASE_URL bawaan: file SQLite prisma/prod.db (bisa diganti lewat Environment Variables)
// 2. Kalau tabel belum ada, dibuat dari prisma/schema.sql (tidak butuh Prisma CLI)
// 3. Kalau database masih kosong, diisi dari prisma/content.json (isi web, tanpa pesan pengunjung)
// 4. Proyek dan sertifikat baru di content.json (slug / URL belum ada di server) ditambahkan
// 5. Menjalankan "next start". Data yang sudah ada tidak pernah ditimpa atau dihapus.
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
    const tables = await db.$queryRawUnsafe(`SELECT name FROM sqlite_master WHERE type='table' AND name='Profile'`);
    if (!tables.length) {
      const sql = readFileSync(path.join(here, "schema.sql"), "utf8").replace(/^--.*$/gm, "");
      for (const stmt of sql.split(";").map((s) => s.trim()).filter(Boolean)) await db.$executeRawUnsafe(stmt);
      console.log("[db] Tabel dibuat");
    }
    const content = JSON.parse(readFileSync(path.join(here, "content.json"), "utf8"));
    if ((await db.profile.count()) === 0) {
      for (const [model, rows] of Object.entries(content)) if (rows.length) await db[model].createMany({ data: rows });
      console.log("[db] Isi web dimuat dari content.json");
    } else {
      // Hanya menambah yang belum ada; id dibiarkan dibuat database supaya tidak bentrok
      const strip = ({ id, ...rest }) => rest;
      for (const p of content.project ?? []) {
        if (await db.project.findUnique({ where: { slug: p.slug } })) continue;
        await db.project.create({ data: strip(p) });
        console.log("[db] Proyek baru:", p.slug);
      }
      for (const c of content.certificate ?? []) {
        if (await db.certificate.findFirst({ where: { title: c.title, issuer: c.issuer } })) continue;
        await db.certificate.create({ data: strip(c) });
        console.log("[db] Sertifikat baru:", c.title);
      }
    }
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
