"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useActionState, useState } from "react";
import type { Field } from "@/lib/resources";
import type { FormState } from "@/app/admin/actions";

const input = "mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[15px] outline-none focus:border-ink";

function ImageField({ f, initial, error }: { f: Field; initial: string; error?: string }) {
  const [url, setUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function upload(file: File) {
    setBusy(true);
    setMsg("");
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    const json = await res.json();
    setBusy(false);
    if (res.ok) setUrl(json.url);
    else setMsg(json.error ?? "Gagal mengunggah.");
  }

  const isImage = url && !url.toLowerCase().endsWith(".pdf");
  return (
    <div>
      <span className="text-sm font-medium">{f.label}</span>
      <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-center">
        {isImage ? <img src={url} alt="" className="h-20 w-32 rounded-lg border border-line object-cover" /> : null}
        <input name={f.name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="URL atau unggah file" className={`${input} !mt-0 flex-1`} />
        <label className="btn btn-ghost cursor-pointer justify-center !text-sm">
          {busy ? "Mengunggah…" : "Unggah"}
          <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </label>
      </div>
      {f.help ? <p className="mt-1 text-xs text-muted">{f.help}</p> : null}
      {msg || error ? <p className="mt-1 text-sm text-red-600">{msg || error}</p> : null}
    </div>
  );
}

export default function FieldForm({
  fields,
  values,
  action,
  cancelHref,
  submitLabel = "Simpan",
}: {
  fields: Field[];
  values: Record<string, unknown>;
  action: (s: FormState, f: FormData) => Promise<FormState>;
  cancelHref?: string;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const errs = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid max-w-3xl gap-6">
      {state.error ? <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p> : null}
      {state.saved ? (
        <p className="rounded-lg bg-accent-soft px-4 py-3 text-sm text-accent" role="status">
          Perubahan tersimpan dan langsung tampil di website.
        </p>
      ) : null}

      {fields.map((f) => {
        const v = values[f.name];
        if (f.type === "image") return <ImageField key={f.name} f={f} initial={String(v ?? "")} error={errs[f.name]} />;
        if (f.type === "boolean")
          return (
            <label key={f.name} className="flex items-center gap-3 text-sm font-medium">
              <input type="checkbox" name={f.name} defaultChecked={v === undefined ? true : Boolean(v)} className="size-4 accent-[var(--accent)]" />
              {f.label}
            </label>
          );
        return (
          <label key={f.name} className="block">
            <span className="text-sm font-medium">
              {f.label}
              {f.required ? <span className="text-accent"> *</span> : null}
            </span>
            {f.type === "textarea" ? (
              <textarea name={f.name} defaultValue={String(v ?? "")} rows={4} className={input} />
            ) : (
              <input
                name={f.name}
                type={f.type === "number" ? "number" : f.type === "url" ? "url" : "text"}
                defaultValue={String(v ?? "")}
                className={input}
              />
            )}
            {f.help ? <span className="mt-1 block text-xs text-muted">{f.help}</span> : null}
            {errs[f.name] ? <span className="mt-1 block text-sm text-red-600">{errs[f.name]}</span> : null}
          </label>
        );
      })}

      <div className="sticky bottom-0 -mx-1 flex gap-3 border-t border-line bg-bg/90 px-1 py-4 backdrop-blur">
        <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
          {pending ? "Menyimpan…" : submitLabel}
        </button>
        {cancelHref ? (
          <Link href={cancelHref} className="btn btn-ghost">
            Batal
          </Link>
        ) : null}
      </div>
    </form>
  );
}
