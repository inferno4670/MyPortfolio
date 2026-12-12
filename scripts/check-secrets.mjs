/**
 * Local leak check. Reads .env.local, then searches build output and source
 * for the actual secret values. Prints only counts and file names, never values.
 */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const env = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
const vars = {};
for (const line of env.split(/\r?\n/)) {
  const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
  if (m) vars[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
}

const sensitive = Object.entries(vars).filter(
  ([k, v]) => /SERVICE_ROLE|AUTH_SECRET|PASSWORD_HASH|ADMIN_PASSWORD/.test(k) && v.length > 8,
);

console.log("Sensitive vars present:", sensitive.map(([k]) => k).join(", ") || "none");

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules") continue;
    const p = join(dir, entry);
    const s = statSync(p);
    if (s.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const files = [...walk(".next/static"), ...walk(".next/server/app"), ...walk("app"), ...walk("components"), ...walk("lib"), ...walk("content"), ...walk("public")];
const text = files.filter((f) => /\.(js|mjs|cjs|json|html|txt|map|css)$/.test(f));
let hits = 0;
for (const [key, value] of sensitive) {
  const found = text.filter((f) => {
    try {
      return readFileSync(f, "utf8").includes(value);
    } catch {
      return false;
    }
  });
  if (found.length) {
    hits += found.length;
    console.log(`LEAK ${key} in:`, found.slice(0, 5).join(", "));
  }
}

// The publishable key may appear in the browser only if it is NEXT_PUBLIC_.
const anon = vars.SUPABASE_ANON_KEY;
if (anon) {
  const inClient = walk(".next/static").filter((f) => /\.(js|css|map)$/.test(f)).some((f) => readFileSync(f, "utf8").includes(anon));
  console.log("Publishable key in client bundle:", inClient ? "yes" : "no");
}

console.log("Scanned files:", text.length, "| secret hits:", hits);
