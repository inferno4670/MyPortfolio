"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAuthConfigured, startSession, verifyAdminCredentials } from "@/lib/auth";

export type LoginState = { error: string | null };

const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const ERROR_MESSAGE = "Those credentials were not accepted.";

/**
 * In-memory, per-process rate limit. It resets when the server restarts and is
 * not shared between instances; a durable store belongs with the API that will
 * own authentication in increment 2.
 */
const attempts = new Map<string, { count: number; startedAt: number }>();

async function attemptKey(): Promise<string> {
  const headerList = await headers();
  return (
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "local"
  );
}

export async function signIn(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (!isAuthConfigured) {
    return {
      error:
        "No administrator credentials are configured on this server. Run `bun run admin:password` and restart.",
    };
  }

  const key = await attemptKey();
  const now = Date.now();
  const record = attempts.get(key);
  const active = record && now - record.startedAt < ATTEMPT_WINDOW_MS;

  if (active && record.count >= MAX_ATTEMPTS) {
    return { error: "Too many attempts. Try again in a few minutes." };
  }

  const id = String(formData.get("adminId") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!id || !password || !verifyAdminCredentials(id, password)) {
    attempts.set(key, {
      count: active ? record.count + 1 : 1,
      startedAt: active ? record.startedAt : now,
    });
    return { error: ERROR_MESSAGE };
  }

  attempts.delete(key);
  await startSession(id);
  redirect("/admin");
}
