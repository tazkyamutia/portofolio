# Portofolio + CMS

Website portofolio formal dengan dashboard admin untuk mengelola isi (tambah, edit, hapus).

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Prisma · SQLite (dev) · Motion · Lenis

## Menjalankan

```bash
npm install
npm run db:setup   # buat database + isi data awal (menimpa data yang ada)
npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin (password ada di `ADMIN_PASSWORD` pada file `.env`)

## Struktur

| Path | Isi |
|---|---|
| `src/app/(site)` | Halaman publik: beranda dan `/proyek/[slug]` (studi kasus) |
| `src/app/admin` | Login, dashboard, form CRUD, kotak pesan |
| `src/lib/resources.ts` | Definisi koleksi CMS. Tambah field di sini **dan** di `prisma/schema.prisma` |
| `src/components/site` | Hero, diagram alur, daftar proyek, form kontak |
| `prisma/schema.prisma` | Skema database |

## Yang dikelola dari CMS

Profil (nama, headline, bio, foto, CV, tautan sosial) · Proyek dengan studi kasus · Pengalaman · Keahlian · Bidang fokus · Sertifikat · Pesan dari form kontak.

## Deploy (Vercel + Supabase)

1. Buat project di Supabase, salin connection string Postgres.
2. Di `prisma/schema.prisma` ganti `provider = "sqlite"` menjadi `"postgresql"`.
3. Di Vercel isi environment: `DATABASE_URL`, `ADMIN_PASSWORD` (password kuat), `AUTH_SECRET` (string acak panjang).
4. Jalankan `npx prisma db push` lalu `npx tsx prisma/seed.ts` sekali ke database Supabase.
5. Upload file: Vercel tidak menyimpan file di disk. Ganti isi `src/app/api/upload/route.ts` agar mengunggah ke Supabase Storage, atau tempel URL gambar langsung di form.
