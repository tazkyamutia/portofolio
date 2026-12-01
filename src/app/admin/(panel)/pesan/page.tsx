import { db } from "@/lib/db";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { deleteMessage, toggleRead } from "../../actions";

export default async function MessagesPage() {
  const msgs = await db.message.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <h1 className="font-serif text-4xl">Pesan</h1>
      <p className="mt-2 mb-8 text-muted">Masuk dari form kontak di website.</p>
      {msgs.length === 0 ? <p className="text-sm text-muted">Belum ada pesan.</p> : null}
      <ul className="grid max-w-3xl gap-3">
        {msgs.map((m) => (
          <li key={m.id} className={`rounded-xl border p-5 ${m.read ? "border-line" : "border-accent bg-accent-soft/40"}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">
                {m.name}{" "}
                <a href={`mailto:${m.email}`} className="font-normal text-muted hover:text-accent">
                  {m.email}
                </a>
              </p>
              <span className="text-xs text-muted">{m.createdAt.toLocaleString("id-ID")}</span>
            </div>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">{m.body}</p>
            <div className="mt-4 flex gap-1">
              <form action={toggleRead.bind(null, m.id, !m.read)}>
                <button className="rounded-md px-2.5 py-1.5 text-sm hover:bg-surface">{m.read ? "Tandai belum dibaca" : "Tandai sudah dibaca"}</button>
              </form>
              <ConfirmButton action={deleteMessage.bind(null, m.id)} message="Hapus pesan ini? Tindakan ini tidak bisa dibatalkan." />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
