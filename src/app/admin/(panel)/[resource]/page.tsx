import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getResource } from "@/lib/resources";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { deleteItem } from "../../actions";

type Props = { params: Promise<{ resource: string }>; searchParams: Promise<{ saved?: string; deleted?: string }> };

export default async function ListPage({ params, searchParams }: Props) {
  const { resource } = await params;
  const sp = await searchParams;
  const res = getResource(resource);
  if (!res) notFound();
  const rows = (await (db as unknown as Record<string, { findMany(a: object): Promise<Record<string, unknown>[]> }>)[res.model].findMany({
    orderBy: { order: "asc" },
  })) as Record<string, unknown>[];
  const labelOf = (name: string) => res.fields.find((f) => f.name === name)?.label ?? name;
  const show = (v: unknown) => (typeof v === "boolean" ? (v ? "Ya" : "Tidak") : String(v ?? ""));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">{res.label}</h1>
          <p className="mt-2 text-muted">{rows.length} item</p>
        </div>
        <Link href={`/admin/${res.key}/baru`} className="btn btn-primary">
          + Tambah {res.singular}
        </Link>
      </div>

      {sp.saved || sp.deleted ? (
        <p className="mt-6 rounded-lg bg-accent-soft px-4 py-3 text-sm text-accent" role="status">
          {sp.saved ? "Tersimpan." : "Terhapus."} Website sudah diperbarui.
        </p>
      ) : null}

      <div className="mt-8 overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-muted">
            <tr>
              {res.columns.map((c) => (
                <th key={c} className="px-4 py-3 font-medium">{labelOf(c)}</th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={String(r.id)} className="hover:bg-surface/60">
                {res.columns.map((c, i) => (
                  <td key={c} className="max-w-xs truncate px-4 py-3">
                    {i === 0 ? (
                      <Link href={`/admin/${res.key}/${r.id}`} className="font-medium hover:text-accent">
                        {show(r[c])}
                      </Link>
                    ) : (
                      <span className="text-muted">{show(r[c])}</span>
                    )}
                  </td>
                ))}
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/${res.key}/${r.id}`} className="rounded-md px-2.5 py-1.5 text-sm hover:bg-surface">
                      Edit
                    </Link>
                    <ConfirmButton
                      action={deleteItem.bind(null, res.key, Number(r.id))}
                      message={`Hapus "${show(r[res.columns[0]])}"? Tindakan ini tidak bisa dibatalkan.`}
                    />
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={res.columns.length + 1} className="px-4 py-10 text-center text-muted">
                  Belum ada data.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
