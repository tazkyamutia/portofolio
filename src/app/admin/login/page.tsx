"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form action={action} className="w-full max-w-sm rounded-2xl border border-line bg-surface p-8">
        <p className="eyebrow">Dashboard</p>
        <h1 className="mt-2 font-serif text-4xl">Masuk admin</h1>
        <label className="mt-8 block text-sm font-medium">
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            autoFocus
            className="mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2.5 outline-none focus:border-ink"
          />
        </label>
        {state.error ? <p className="mt-2 text-sm text-red-600">{state.error}</p> : null}
        <button type="submit" disabled={pending} className="btn btn-primary mt-6 w-full justify-center disabled:opacity-60">
          {pending ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </main>
  );
}
