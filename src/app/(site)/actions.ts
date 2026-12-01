"use server";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Error dikirim sebagai penanda saja; teksnya diterjemahkan di form sesuai bahasa aktif.
export type ContactState = { ok?: boolean; errors?: Partial<Record<"name" | "email" | "body", true>> };

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  if (form.get("website")) return { ok: true }; // honeypot anti-spam
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const errors: ContactState["errors"] = {};
  if (name.length < 2) errors.name = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = true;
  if (body.length < 10) errors.body = true;
  if (Object.keys(errors).length) return { errors };
  await db.message.create({ data: { name: name.slice(0, 120), email: email.slice(0, 200), body: body.slice(0, 5000) } });
  revalidatePath("/admin");
  return { ok: true };
}
