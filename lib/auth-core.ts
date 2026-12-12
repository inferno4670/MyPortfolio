import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Password and session primitives, with no framework imports, so the
 * configuration script can use the same code the server does.
 *
 * Passwords are stored as `scrypt:<saltHex>:<hashHex>` using Node's standard
 * scrypt (N=16384, r=8, p=1, 64-byte key). Comparison is constant time.
 *
 * The separator is `:` rather than `$` because Next expands `$name` inside
 * .env values, which would silently corrupt a dollar-separated hash.
 */

const SCRYPT_KEY_LENGTH = 64;
const SALT_BYTES = 16;

export function constantTimeEquals(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function parseHash(stored: string): { saltHex: string; hashHex: string } | null {
  const parts = stored.split(stored.includes("$") ? "$" : ":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return null;
  if (!parts[1] || !parts[2]) return null;
  return { saltHex: parts[1], hashHex: parts[2] };
}

export function hashPassword(password: string): string {
  const salt = randomBytes(SALT_BYTES);
  const hash = scryptSync(password.normalize("NFKC"), salt, SCRYPT_KEY_LENGTH);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parsed = parseHash(stored);
  if (!parsed) return false;

  const { saltHex, hashHex } = parsed;

  const expected = Buffer.from(hashHex, "hex");
  if (expected.length !== SCRYPT_KEY_LENGTH) return false;

  const candidate = scryptSync(
    password.normalize("NFKC"),
    Buffer.from(saltHex, "hex"),
    SCRYPT_KEY_LENGTH,
  );

  return timingSafeEqual(candidate, expected);
}

/**
 * Both comparisons always run, so an unknown ID and a wrong password cost the
 * same work and cannot be distinguished by timing.
 */
export function verifyCredentials(input: {
  id: string;
  password: string;
  expectedId: string;
  expectedHash: string;
}): boolean {
  const passwordOk = verifyPassword(input.password, input.expectedHash);
  const idOk = constantTimeEquals(input.id, input.expectedId);
  return passwordOk && idOk;
}

export type SessionPayload = {
  subject: string;
  expiresAt: number;
};

export function createSessionToken(
  subject: string,
  secret: string,
  ttlSeconds: number,
): string {
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = Buffer.from(
    JSON.stringify({ sub: subject, exp: expiresAt }),
  ).toString("base64url");
  const signature = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
): SessionPayload | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!constantTimeEquals(signature, expected)) return null;

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { sub?: unknown; exp?: unknown };

    if (typeof data.sub !== "string" || typeof data.exp !== "number") {
      return null;
    }
    if (data.exp * 1000 <= Date.now()) return null;

    return { subject: data.sub, expiresAt: data.exp };
  } catch {
    return null;
  }
}
