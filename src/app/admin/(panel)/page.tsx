import Link from "next/link";
import { db } from "@/lib/db";

export default async function Dashboard() {
  const [projects, exp, skills, certs, msgs, latest] = await Promise.all([
    db.project.count(),
    db.experience.count(),
    db.skill.count(),
    db.certificate.count(),
    db.message.count({ where: { read: false } }),
    db.message.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const stats = [
    { label: "Proyek", n: projects, href: "/admin/proyek" },
    { label: "Pengalaman", n: exp, href: "/admin/pengalaman" },
    { label: "Keahlian", n: skills, href: "/admin/keahlian" },
    { label: "Sertifikat", n: certs, href: "/admin/sertifikat" },
    { label: "Pesan baru", n: msgs, href: "/admin/pesan" },
  ];

  return (
    <div>
      <h1 className="font-serif text-4xl">Ringkasan</h1>
      <p className="mt-2 text-muted">Semua perubahan di sini langsung tampil di website.</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-xl border border-line bg-surface p-5 transition-transform hover:-translate-y-0.5">
            <p className="eyebrow">{s.label}</p>
            <p className="mt-3 font-serif text-4xl">{s.n}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-12 text-lg font-medium">Pesan terbaru</h2>
      {latest.length ? (
        <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
          {latest.map((m) => (
            <li key={m.id} className="flex justify-between gap-4 p-4 text-sm">
              <span className={m.read ? "text-muted" : "font-medium"}>
                {m.name} · {m.email}
              </span>
              <span className="text-muted">{m.createdAt.toLocaleDateString("id-ID")}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted">Belum ada pesan dari form kontak.</p>
      )}
    </div>
  );
}
