"use server";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { blockedFor, clientIp, record } from "@/lib/rate-limit";

type Field = "name" | "email" | "body";

/*
  Error dikirim sebagai penanda saja; teksnya diterjemahkan di form sesuai bahasa aktif.
  `values` dikembalikan supaya isian tidak hilang saat validasi gagal atau server bermasalah
  (React mengosongkan form setiap kali action selesai).
*/
export type ContactState = {
  ok?: boolean;
  failed?: boolean;
  limited?: boolean;
  errors?: Partial<Record<Field, true>>;
  values?: Partial<Record<Field, string>>;
};

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  if (form.get("website")) return { ok: true }; // honeypot anti-spam
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const values = { name, email, body };

  const errors: ContactState["errors"] = {};
  if (name.length < 2) errors.name = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = true;
  if (body.length < 10) errors.body = true;
  if (Object.keys(errors).length) return { errors, values };

  // Batasi banjir pesan dari satu IP (spam otomatis), isian tetap dikembalikan
  const ip = await clientIp();
  if (blockedFor("contact", ip)) return { limited: true, values };
  record("contact", ip);

  try {
    await db.message.create({ data: { name: name.slice(0, 120), email: email.slice(0, 200), body: body.slice(0, 5000) } });
  } catch (e) {
    console.error("[contact] gagal menyimpan pesan", e);
    return { failed: true, values };
  }
  revalidatePath("/admin");
  return { ok: true };
}
