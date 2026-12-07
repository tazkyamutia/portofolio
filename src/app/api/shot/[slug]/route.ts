import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { db } from "@/lib/db";

/*
  Screenshot otomatis dari URL demo proyek.
  - Hanya untuk proyek yang ada di database (bukan proxy bebas untuk URL apa pun).
  - Diambil sekali lewat layanan Microlink, lalu disimpan di .cache/shots.
    Kunjungan berikutnya langsung dari file lokal, tanpa memanggil layanan luar lagi.
  - Nama file memuat hash URL, jadi kalau URL demo diganti di CMS, screenshot otomatis diperbarui.
  - Disimpan sebagai WebP 1200px (bukan JPEG 1440px mentah) supaya jauh lebih ringan di HP.
*/
export const runtime = "nodejs";

const DIR = path.join(process.cwd(), ".cache", "shots");
const inflight = new Map<string, Promise<Buffer | null>>();

async function capture(url: string): Promise<Buffer | null> {
  const api = new URL("https://api.microlink.io/");
  api.searchParams.set("url", url);
  api.searchParams.set("screenshot", "true");
  api.searchParams.set("meta", "false");
  api.searchParams.set("embed", "screenshot.url");
  api.searchParams.set("type", "jpeg");
  api.searchParams.set("viewport.width", "1440");
  api.searchParams.set("viewport.height", "900");
  api.searchParams.set("waitForTimeout", "5000");
  try {
    const res = await fetch(api, { signal: AbortSignal.timeout(45_000) });
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) return null;
    return shrink(Buffer.from(await res.arrayBuffer()));
  } catch {
    return null;
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await db.project.findUnique({ where: { slug }, select: { demoUrl: true } });
  const url = project?.demoUrl?.trim();
  if (!url || !/^https?:\/\//i.test(url)) return new Response(null, { status: 404 });

  const hash = createHash("sha1").update(url).digest("hex").slice(0, 10);
  const base = path.join(DIR, `${slug.replace(/[^a-z0-9-]/gi, "")}-${hash}`);
  const file = `${base}.webp`;

  let img: Buffer | null = await readFile(file).catch(() => null);
  // Screenshot lama (JPEG) dikonversi sekali, tanpa memanggil layanan luar lagi
  if (!img) {
    const old = await readFile(`${base}.jpg`).catch(() => null);
    if (old) {
      img = await shrink(old);
      if (img) await writeFile(file, img);
    }
  }
  if (!img) {
    let job = inflight.get(file);
    if (!job) {
      job = capture(url).then(async (buf) => {
        if (buf) {
          await mkdir(DIR, { recursive: true });
          await writeFile(file, buf);
        }
        return buf;
      });
      inflight.set(file, job);
      job.finally(() => inflight.delete(file));
    }
    img = await job;
  }
  if (!img) return new Response(null, { status: 502 });

  return new Response(new Uint8Array(img), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}

async function shrink(buf: Buffer): Promise<Buffer | null> {
  try {
    return await sharp(buf).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
  } catch {
    return null;
  }
}
