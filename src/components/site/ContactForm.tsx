"use client";
import { useActionState } from "react";
import { sendMessage, type ContactState } from "@/app/(site)/actions";
import type { Dict, Lang } from "@/lib/i18n";

const input =
  "mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] outline-none transition-colors placeholder:text-muted/70 focus:border-ink";

export default function ContactForm({ lang, tr }: { lang: Lang; tr: Dict["contact"] }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, {});
  const err = state.errors ?? {};

  if (state.ok) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8" role="status" lang={lang}>
        <p className="font-serif text-3xl">{tr.thanks}</p>
        <p className="mt-2 text-muted">{tr.thanksBody}</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-5" noValidate>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm">
          {tr.name}
          <input name="name" className={input} autoComplete="name" aria-invalid={!!err.name} />
          {err.name ? <span className="mt-1.5 block text-sm text-red-600">{tr.errName}</span> : null}
        </label>
        <label className="block text-sm">
          {tr.email}
          <input name="email" type="email" className={input} autoComplete="email" aria-invalid={!!err.email} />
          {err.email ? <span className="mt-1.5 block text-sm text-red-600">{tr.errEmail}</span> : null}
        </label>
      </div>
      <label className="block text-sm">
        {tr.message}
        <textarea name="body" rows={5} className={input} aria-invalid={!!err.body} />
        {err.body ? <span className="mt-1.5 block text-sm text-red-600">{tr.errBody}</span> : null}
      </label>
      <div>
        <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
          {pending ? tr.sending : tr.send} <span className="arrow" aria-hidden>→</span>
        </button>
      </div>
    </form>
  );
}
