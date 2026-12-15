"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { sendMessage, type ContactState } from "@/app/(site)/actions";
import type { Dict, Lang } from "@/lib/i18n";

const input =
  "mt-2 w-full rounded-xl border bg-surface px-4 py-3 text-[15px] outline-none transition-colors placeholder:text-muted/70";
// Garis memakai --muted (bukan --line) supaya batas kotak terlihat jelas, kontras ≥ 3:1 di kedua mode
const ok = "border-muted/80 hover:border-muted focus:border-ink";
// Warna error dari token --danger: terbaca (kontras > 4.5:1) di mode terang maupun gelap
const bad = "border-danger focus:border-danger";
const errText = "mt-1.5 flex items-center gap-1.5 text-sm text-danger";

function ErrIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.5v4.2M8 10.9v.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function ContactForm({ lang, tr, email }: { lang: Lang; tr: Dict["contact"]; email?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, {});
  const [closed, setClosed] = useState<ContactState | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const err = state.errors ?? {};
  const v = state.values ?? {};

  // Tiap hasil kirim mendapat kunci baru, jadi isian dipulihkan dari `values` setelah React mengosongkan form
  const ids = useRef(new WeakMap<ContactState, number>());
  const count = useRef(0);
  if (!ids.current.has(state)) ids.current.set(state, ++count.current);
  const key = ids.current.get(state);

  // Setelah validasi gagal, fokus langsung ke kolom pertama yang perlu diperbaiki
  useEffect(() => {
    const first = (["name", "email", "body"] as const).find((f) => state.errors?.[f]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  if (state.ok && closed !== state) {
    return (
      <div className="contact-done rounded-2xl border border-line bg-surface p-6 sm:p-8" role="status" lang={lang}>
        <span className="grid size-11 place-items-center rounded-full bg-accent/15 text-accent">
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <path className="contact-check" d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <p className="mt-4 h-card">{tr.thanks}</p>
        <p className="mt-2 text-muted">{tr.thanksBody}</p>
        <button type="button" onClick={() => setClosed(state)} className="link-draw mt-5 text-sm text-ink">
          {tr.again}
        </button>
      </div>
    );
  }

  return (
    <form ref={form} key={key} action={action} className="grid gap-5" noValidate aria-busy={pending}>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm">
          {tr.name}
          <input
            name="name"
            defaultValue={v.name}
            maxLength={120}
            className={`${input} ${err.name ? bad : ok}`}
            autoComplete="name"
            aria-invalid={!!err.name}
            aria-describedby={err.name ? "err-name" : undefined}
          />
          {err.name ? (
            <span id="err-name" className={errText}>
              <ErrIcon /> {tr.errName}
            </span>
          ) : null}
        </label>
        <label className="block text-sm">
          {tr.email}
          <input
            name="email"
            type="email"
            defaultValue={v.email}
            maxLength={200}
            className={`${input} ${err.email ? bad : ok}`}
            autoComplete="email"
            aria-invalid={!!err.email}
            aria-describedby={err.email ? "err-email" : undefined}
          />
          {err.email ? (
            <span id="err-email" className={errText}>
              <ErrIcon /> {tr.errEmail}
            </span>
          ) : null}
        </label>
      </div>
      <label className="block text-sm">
        {tr.message}
        <textarea
          name="body"
          rows={5}
          defaultValue={v.body}
          maxLength={5000}
          className={`${input} ${err.body ? bad : ok}`}
          aria-invalid={!!err.body}
          aria-describedby={err.body ? "err-body" : undefined}
        />
        {err.body ? (
          <span id="err-body" className={errText}>
            <ErrIcon /> {tr.errBody}
          </span>
        ) : null}
      </label>

      {/* Server bermasalah: isian tetap ada, ada jalan keluar lewat email */}
      {state.failed || state.limited ? (
        <div role="alert" className="flex gap-3 rounded-xl border border-danger/50 bg-danger/10 p-4 text-sm">
          <span className="mt-0.5 text-danger">
            <ErrIcon />
          </span>
          <div>
            <p className="font-medium text-ink">{tr.failTitle}</p>
            <p className="mt-1 text-muted">
              {state.limited ? tr.limited : tr.failBody}
              {email ? (
                <>
                  {" "}
                  <a href={`mailto:${email}`} className="link-draw font-medium text-ink">
                    {email}
                  </a>
                  .
                </>
              ) : null}
            </p>
          </div>
        </div>
      ) : null}

      <div>
        <button type="submit" disabled={pending} className="btn btn-primary disabled:cursor-wait disabled:opacity-60">
          {pending ? (
            <>
              <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              {tr.sending}
            </>
          ) : (
            <>
              {state.failed ? tr.retry : tr.send} <span className="arrow" aria-hidden>→</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
