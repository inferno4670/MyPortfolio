"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = { error: null };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="border-t-2 border-ink pt-6">
      <div className="space-y-8">
        <label className="block">
          <span className="label text-muted">Administrator ID</span>
          <input
            name="adminId"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            className="mt-2 w-full border-b border-line bg-transparent py-2 text-lg outline-none transition-colors focus:border-ink"
          />
        </label>

        <label className="block">
          <span className="label text-muted">Password</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-2 w-full border-b border-line bg-transparent py-2 text-lg outline-none transition-colors focus:border-ink"
          />
        </label>
      </div>

      {state.error ? (
        <p
          role="alert"
          className="mt-6 border-l-2 border-accent pl-3 text-sm leading-relaxed text-accent"
        >
          {state.error}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="submit"
          disabled={pending}
          className="label border border-ink px-4 py-2.5 transition-colors hover:bg-ink hover:text-paper disabled:opacity-60"
        >
          {pending ? "Checking…" : "Sign in"}
        </button>
        <p className="label text-muted">Session · 8 hours</p>
      </div>
    </form>
  );
}
