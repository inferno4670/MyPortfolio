/**
 * Checks /admin/login: no secrets in the HTML, robots noindex, and the
 * per-IP attempt limit after repeated wrong passwords.
 * Usage: bun scripts/check-login-limit.mjs http://127.0.0.1:3002
 */
const base = process.argv[2] ?? "http://127.0.0.1:3002";

const page = await fetch(`${base}/admin/login`);
const html = await page.text();

const hasNoIndex = /name="robots"[^>]*content="noindex/i.test(html);
console.log(`${hasNoIndex ? "PASS" : "FAIL"}  login page marked noindex`);

const secretish = /(scrypt:[0-9a-f]+:|AUTH_SECRET=|SUPABASE_SERVICE_ROLE_KEY=ey)/i.test(html);
console.log(`${secretish ? "FAIL" : "PASS"}  no credential values in login HTML`);

const decode = (value) =>
  value
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");

// The progressive-enhancement form posts its own hidden fields back.
const hidden = [...html.matchAll(/<input type="hidden" name="(\$ACTION[^"]*)"(?: value="([^"]*)")?/g)].map(
  ([, name, value]) => [name, decode(value ?? "")],
);
const actionId = /\$ACTION_1:0" value="\{&quot;id&quot;:&quot;([^&]+)&quot;/.exec(html)?.[1];
console.log(`Hidden action fields: ${hidden.length}, action id: ${actionId ? "found" : "missing"}`);

let limited = false;
for (let attempt = 1; attempt <= 7; attempt += 1) {
  const body = new FormData();
  for (const [name, value] of hidden) body.set(name, value);
  body.set("adminId", "not-the-admin");
  body.set("password", "wrong-password-value");

  const res = await fetch(`${base}/admin/login`, {
    method: "POST",
    // No Next-Action header: this is the plain HTML form fallback, which is
    // exactly what a browser without JavaScript sends.
    body,
    redirect: "manual",
  });
  const text = await res.text();
  console.log(
    `  attempt ${attempt}: status ${res.status}, rejected=${/not accepted/i.test(text)}, limited=${/too many attempts/i.test(text)}`,
  );
  if (/too many attempts/i.test(text)) {
    limited = true;
    console.log(`PASS  rate limit reached after ${attempt} attempt(s)`);
    break;
  }
}

if (!limited && actionId) console.log("FAIL  rate limit did not trigger after 7 attempts");
