import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { resources } from "@/lib/resources";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const unread = await db.message.count({ where: { read: false } });
  const link = "flex items-center justify-between rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-ink";

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-line p-4 md:sticky md:top-0 md:h-screen md:border-r md:border-b-0 md:p-5">
        <Link href="/admin" className="block px-3 py-2 font-serif text-2xl">
          CMS Portofolio
        </Link>
        <nav className="mt-4 flex gap-1 overflow-x-auto md:flex-col" aria-label="Admin">
          <Link href="/admin" className={link}>Ringkasan</Link>
          <Link href="/admin/profil" className={link}>Profil</Link>
          {resources.map((r) => (
            <Link key={r.key} href={`/admin/${r.key}`} className={link}>
              {r.label}
            </Link>
          ))}
          <Link href="/admin/pesan" className={link}>
            Pesan
            {unread ? <span className="ml-2 rounded-full bg-accent px-2 text-xs text-accent-ink">{unread}</span> : null}
          </Link>
        </nav>
        <div className="mt-6 flex gap-2 border-t border-line pt-4 md:flex-col">
          <Link href="/" target="_blank" className={link}>Lihat website ↗</Link>
          <form action={logout}>
            <button className={`${link} w-full`}>Keluar</button>
          </form>
        </div>
      </aside>
      <main className="p-5 md:p-10">{children}</main>
    </div>
  );
}
