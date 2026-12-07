import "server-only";
import { headers } from "next/headers";

/*
  Pembatas sederhana di memori, per alamat IP.
  Cukup untuk satu server (VPS / Railway). Kalau nanti jalan di banyak instance (mis. serverless),
  ganti dengan penyimpanan bersama seperti Upstash Redis.
*/
type Hit = { count: number; until: number };
const buckets = new Map<string, Map<string, Hit>>();

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

function bucket(name: string) {
  let b = buckets.get(name);
  if (!b) buckets.set(name, (b = new Map()));
  return b;
}

/** Sisa waktu blokir dalam detik; 0 berarti boleh lanjut. */
export function blockedFor(name: string, ip: string) {
  const hit = bucket(name).get(ip);
  if (!hit || hit.until <= Date.now()) return 0;
  return hit.count >= limits[name].max ? Math.ceil((hit.until - Date.now()) / 1000) : 0;
}

/** Catat satu percobaan; jendela waktu dimulai dari percobaan pertama. */
export function record(name: string, ip: string) {
  const b = bucket(name);
  const now = Date.now();
  const hit = b.get(ip);
  if (!hit || hit.until <= now) b.set(ip, { count: 1, until: now + limits[name].windowMs });
  else hit.count += 1;
  // Bersihkan entri kedaluwarsa supaya memori tidak terus bertambah
  if (b.size > 500) for (const [k, v] of b) if (v.until <= now) b.delete(k);
}

export function reset(name: string, ip: string) {
  bucket(name).delete(ip);
}

const limits: Record<string, { max: number; windowMs: number }> = {
  // 5 kali salah password → dikunci 15 menit
  login: { max: 5, windowMs: 15 * 60 * 1000 },
  // 5 pesan per 10 menit dari satu IP
  contact: { max: 5, windowMs: 10 * 60 * 1000 },
};
