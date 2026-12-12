/**
 * Configures the single administrator for this project.
 *
 *   bun run admin:password
 *
 * Writes ADMIN_ID, ADMIN_PASSWORD_HASH (scrypt, random salt) and, if absent,
 * AUTH_SECRET to .env.local. The password itself is never printed, logged or
 * written anywhere.
 */

import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline/promises";
import { hashPassword } from "../lib/auth-core";

const MIN_LENGTH = 12;

const envPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  ".env.local",
);

function readHidden(prompt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) {
      reject(new Error("Password prompt needs an interactive terminal."));
      return;
    }

    process.stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let value = "";

    const finish = (result: string) => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.off("data", onData);
      process.stdout.write("\n");
      resolve(result);
    };

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          finish(value);
          return;
        }
        if (char === "\u0003") {
          stdin.setRawMode(false);
          process.stdout.write("\n");
          process.exit(130);
        }
        if (char === "\u007f" || char === "\b") {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write("\b \b");
          }
          continue;
        }
        value += char;
        process.stdout.write("*");
      }
    };

    stdin.on("data", onData);
  });
}

async function readPiped(): Promise<string[]> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk as Uint8Array));
  }
  return Buffer.concat(chunks)
    .toString("utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function upsertEnv(source: string, updates: Record<string, string>): string {
  const pending = new Map(Object.entries(updates));
  const lines = source
    .split(/\r?\n/)
    .filter((line) => line.length > 0)
    .map((line) => {
      const match = /^([A-Z0-9_]+)=/.exec(line.trim());
      const key = match?.[1];
      if (!key || !pending.has(key)) return line;
      const value = pending.get(key)!;
      pending.delete(key);
      return `${key}=${value}`;
    });

  for (const [key, value] of pending) lines.push(`${key}=${value}`);

  return `${lines.join("\n")}\n`;
}

async function main(): Promise<void> {
  let id = process.env.ADMIN_ID?.trim() ?? "";
  let password = process.env.ADMIN_PASSWORD ?? "";
  let confirmation = password;

  if (!password) {
    if (process.stdin.isTTY) {
      if (!id) {
        const rl = createInterface({
          input: process.stdin,
          output: process.stdout,
        });
        id = (await rl.question("Administrator ID [admin]: ")).trim() || "admin";
        rl.close();
      }
      password = await readHidden("Password: ");
      confirmation = await readHidden("Confirm password: ");
    } else {
      const values = await readPiped();
      id = id || values.shift() || "admin";
      password = values.shift() ?? "";
      confirmation = values.shift() ?? password;
    }
  }

  id = id || "admin";

  if (password.length < MIN_LENGTH) {
    console.error(
      `Password must be at least ${MIN_LENGTH} characters. Nothing was written.`,
    );
    process.exitCode = 1;
    return;
  }

  if (password !== confirmation) {
    console.error("Passwords did not match. Nothing was written.");
    process.exitCode = 1;
    return;
  }

  const existing = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
  const updates: Record<string, string> = {
    ADMIN_ID: id,
    ADMIN_PASSWORD_HASH: hashPassword(password),
  };

  if (!/^AUTH_SECRET=.+$/m.test(existing)) {
    updates.AUTH_SECRET = randomBytes(32).toString("base64url");
  }

  writeFileSync(envPath, upsertEnv(existing, updates), "utf8");

  console.log(`Administrator ID: ${id}`);
  console.log("Password hash written to .env.local. Restart the server to apply.");
}

await main();
