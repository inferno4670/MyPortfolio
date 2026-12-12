/**
 * Live access check against the configured Supabase project.
 *
 * Prints status codes and row counts, never keys.
 * A write test creates one temporary row with the service key, tries to change
 * and delete it with the publishable key, then removes it with the service key.
 */
import { readFileSync, existsSync } from "node:fs";

const env = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
const vars = {};
for (const line of env.split(/\r?\n/)) {
  const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
  if (m) vars[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
}

const url = vars.SUPABASE_URL;
const anon = vars.SUPABASE_ANON_KEY;
const service = vars.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anon) {
  console.log("SKIP: Supabase URL or publishable key missing.");
  process.exit(0);
}

const base = { "Content-Type": "application/json" };
const anonHeaders = { ...base, apikey: anon, Authorization: `Bearer ${anon}` };
const serviceHeaders = service
  ? { ...base, apikey: service, Authorization: `Bearer ${service}` }
  : null;

async function req(headers, method, path, body) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: { ...headers, Prefer: "return=representation" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, json, text };
}

let failed = false;
function check(label, ok, detail) {
  if (!ok) failed = true;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` (${detail})` : ""}`);
}

const readings = [
  ["read journey_entries (anon)", "journey_entries?select=id&limit=1"],
  ["read projects (anon)", "projects?select=id&limit=1"],
  ["read site_settings (anon)", "site_settings?select=key&limit=1"],
];
for (const [label, path] of readings) {
  const res = await req(anonHeaders, "GET", path);
  check(label, res.status === 200, `status ${res.status}`);
}

// Direct write attempts that must be rejected or match zero rows.
const postSettings = await req(anonHeaders, "POST", "site_settings", {
  key: "security-test-anon",
  value: { hacked: true },
});
const created = await req(anonHeaders, "GET", "site_settings?select=key&key=eq.security-test-anon");
check(
  "insert site_settings (anon must not create)",
  created.status === 200 && Array.isArray(created.json) && created.json.length === 0,
  `POST ${postSettings.status}, rows ${created.json?.length ?? "?"}`,
);

const patch = await req(anonHeaders, "PATCH", "projects?id=eq.morphix", { title: "hacked" });
const afterPatch = await req(anonHeaders, "GET", "projects?select=title&id=eq.morphix");
const title = afterPatch.json?.[0]?.title;
check(
  "update projects (anon must not change data)",
  title === "Morphix",
  `PATCH ${patch.status}, title ${JSON.stringify(title)}`,
);

if (!serviceHeaders) {
  console.log("SKIP: service key missing, so the delete test needs a real row.");
} else {
  await req(serviceHeaders, "POST", "site_settings", {
    key: "security-test-anon",
    value: { probe: true },
  });
  const del = await req(anonHeaders, "DELETE", "site_settings?key=eq.security-test-anon");
  const still = await req(serviceHeaders, "GET", "site_settings?select=key&key=eq.security-test-anon");
  check(
    "delete site_settings (anon must not delete)",
    Array.isArray(still.json) && still.json.length === 1,
    `DELETE ${del.status}, rows after ${still.json?.length ?? "?"}`,
  );
  await req(serviceHeaders, "DELETE", "site_settings?key=eq.security-test-anon");
}

process.exitCode = failed ? 1 : 0;
