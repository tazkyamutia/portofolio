"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { SESSION_COOKIE, createToken } from "@/lib/session";
import { blockedFor, clientIp, record, reset } from "@/lib/rate-limit";
import { getResource, profileFields, type Field } from "@/lib/resources";

export type FormState = { error?: string; fieldErrors?: Record<string, string>; saved?: boolean };

// ---------- Auth ----------
export async function login(_: FormState, form: FormData): Promise<FormState> {
  // Kunci sementara setelah 5 kali salah dari IP yang sama, supaya password tidak bisa ditebak beruntun
  const ip = await clientIp();
  const wait = blockedFor("login", ip);
  if (wait) return { error: `Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil(wait / 60)} menit.` };
  if ((process.env.AUTH_SECRET ?? "").length < 32) return { error: "AUTH_SECRET di .env minimal 32 karakter acak." };
  const given = Buffer.from(String(form.get("password") ?? ""));
  const expected = Buffer.from(process.env.ADMIN_PASSWORD ?? "");
  const ok = expected.length > 0 && given.length === expected.length && timingSafeEqual(given, expected);
  if (!ok) {
    record("login", ip);
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Password salah." };
  }
  reset("login", ip);
  (await cookies()).set(SESSION_COOKIE, await createToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ---------- Helpers ----------
function parse(fields: Field[], form: FormData) {
  const data: Record<string, string | number | boolean> = {};
  const fieldErrors: Record<string, string> = {};
  for (const f of fields) {
    const raw = form.get(f.name);
    if (f.type === "boolean") {
      data[f.name] = raw === "on";
      continue;
    }
    const v = String(raw ?? "").trim();
    if (f.required && !v) fieldErrors[f.name] = `${f.label} wajib diisi.`;
    if (f.type === "number") data[f.name] = Number.parseInt(v || "0", 10) || 0;
    else data[f.name] = v;
  }
  if ("slug" in data) {
    data.slug = String(data.slug).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!data.slug) fieldErrors.slug = "Slug wajib diisi.";
  }
  return { data, fieldErrors };
}

type Delegate = {
  create(a: { data: unknown }): Promise<unknown>;
  update(a: { where: { id: number }; data: unknown }): Promise<unknown>;
  delete(a: { where: { id: number } }): Promise<unknown>;
};
const delegate = (model: string) => (db as unknown as Record<string, Delegate>)[model];

const refresh = () => revalidatePath("/", "layout");

// ---------- Koleksi ----------
export async function saveItem(key: string, id: number | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const res = getResource(key);
  if (!res) return { error: "Koleksi tidak ditemukan." };
  const { data, fieldErrors } = parse(res.fields, form);
  if (Object.keys(fieldErrors).length) return { fieldErrors, error: "Periksa kembali isian yang ditandai." };
  try {
    if (id) await delegate(res.model).update({ where: { id }, data });
    else await delegate(res.model).create({ data });
  } catch (e) {
    const msg = String(e);
    if (msg.includes("Unique constraint")) return { fieldErrors: { slug: "Slug ini sudah dipakai proyek lain." }, error: "Slug harus unik." };
    return { error: "Gagal menyimpan. Coba lagi." };
  }
  refresh();
  redirect(`/admin/${key}?saved=1`);
}

export async function deleteItem(key: string, id: number) {
  await requireAdmin();
  const res = getResource(key);
  if (!res) return;
  await delegate(res.model).delete({ where: { id } });
  refresh();
  redirect(`/admin/${key}?deleted=1`);
}

// ---------- Profil ----------
export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fieldErrors } = parse(profileFields, form);
  if (Object.keys(fieldErrors).length) return { fieldErrors, error: "Periksa kembali isian yang ditandai." };
  await db.profile.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } as never });
  refresh();
  return { saved: true };
}

// ---------- Pesan ----------
export async function toggleRead(id: number, read: boolean) {
  await requireAdmin();
  await db.message.update({ where: { id }, data: { read } });
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  await db.message.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}
