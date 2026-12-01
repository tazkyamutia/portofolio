import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getResource } from "@/lib/resources";
import FieldForm from "@/components/admin/FieldForm";
import { saveItem } from "../../../actions";

type Props = { params: Promise<{ resource: string; id: string }> };

// Satu halaman untuk tambah ("baru") dan edit (id angka).
export default async function EditPage({ params }: Props) {
  const { resource, id } = await params;
  const res = getResource(resource);
  if (!res) notFound();
  const isNew = id === "baru";
  const numId = isNew ? null : Number(id);
  if (!isNew && !Number.isInteger(numId)) notFound();

  const item = numId
    ? await (db as unknown as Record<string, { findUnique(a: object): Promise<Record<string, unknown> | null> }>)[res.model].findUnique({ where: { id: numId } })
    : {};
  if (!item) notFound();

  return (
    <div>
      <Link href={`/admin/${res.key}`} className="text-sm text-muted hover:text-ink">
        ← {res.label}
      </Link>
      <h1 className="mt-3 mb-8 font-serif text-4xl">{isNew ? `Tambah ${res.singular}` : `Edit ${res.singular}`}</h1>
      <FieldForm
        fields={res.fields}
        values={item}
        action={saveItem.bind(null, res.key, numId)}
        cancelHref={`/admin/${res.key}`}
        submitLabel={isNew ? "Tambahkan" : "Simpan perubahan"}
      />
    </div>
  );
}
