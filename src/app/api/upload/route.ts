import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { isAdmin } from "@/lib/auth";

// Unggah ke public/uploads (untuk development / server sendiri).
// Saat deploy ke Vercel, ganti dengan Supabase Storage atau Vercel Blob.
const allowed: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "application/pdf": ".pdf",
};

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
  const ext = allowed[file.type];
  if (!ext) return NextResponse.json({ error: "Format harus JPG, PNG, WEBP, AVIF, atau PDF." }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "Ukuran maksimal 8 MB." }, { status: 400 });

  // Jenis file dari browser bisa dipalsukan, jadi cek juga tanda tangan byte di awal file
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!matches(file.type, bytes)) return NextResponse.json({ error: "Isi file tidak sesuai formatnya." }, { status: 400 });

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${randomBytes(4).toString("hex")}${ext}`;
  await writeFile(path.join(dir, name), bytes);
  return NextResponse.json({ url: `/uploads/${name}` });
}

function matches(type: string, b: Buffer) {
  const hex = b.subarray(0, 12).toString("hex");
  const ascii = b.subarray(0, 12).toString("latin1");
  switch (type) {
    case "image/jpeg":
      return hex.startsWith("ffd8ff");
    case "image/png":
      return hex.startsWith("89504e470d0a1a0a");
    case "image/webp":
      return ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP";
    case "image/avif":
      return ascii.slice(4, 8) === "ftyp";
    case "application/pdf":
      return ascii.startsWith("%PDF-");
    default:
      return false;
  }
}
