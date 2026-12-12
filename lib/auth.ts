import { cookies } from "next/headers";
import {
  createSessionToken,
  verifyCredentials,
  verifySessionToken,
  type SessionPayload,
} from "./auth-core";

/**
 * Server-only administrator authentication.
 *
 * One administrator is configured through environment variables, so there is
 * no registration, no account list and no email reset to attack:
 *   ADMIN_ID             — the identifier typed at /admin/login
 *   ADMIN_PASSWORD_HASH  — `scrypt:salt:hash`, written by `bun run admin:password`
 *   AUTH_SECRET          — HMAC key for the session cookie
 *
 * Nothing in this module is imported by a client component.
 */

export const ADMIN_COOKIE = "portfolio_admin";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

const adminId = process.env.ADMIN_ID?.trim() ?? "";
const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim() ?? "";
const secret = process.env.AUTH_SECRET?.trim() ?? "";

export const isAuthConfigured = Boolean(adminId && passwordHash && secret);

export function verifyAdminCredentials(id: string, password: string): boolean {
  if (!isAuthConfigured) return false;

  return verifyCredentials({
    id,
    password,
    expectedId: adminId,
    expectedHash: passwordHash,
  });
}

export async function startSession(subject: string): Promise<void> {
  const store = await cookies();

  store.set(
    ADMIN_COOKIE,
    createSessionToken(subject, secret, SESSION_TTL_SECONDS),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    },
  );
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  if (!isAuthConfigured) return null;

  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  return verifySessionToken(token, secret);
}
