import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminSession, isAuthConfigured } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Administrator sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function NotConfigured() {
  return (
    <div className="border-t-2 border-dashed border-line pt-6">
      <p className="label text-accent">Not configured</p>
      <h2 className="mt-3 font-display text-2xl leading-snug">
        No administrator credentials are set on this server.
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Run the setup command in the project folder, choose an ID and a password,
        then restart the server:
      </p>
      <p className="mt-4 border border-line bg-white/40 px-3 py-2 font-mono text-xs">
        bun run admin:password
      </p>
      <p className="mt-4 text-xs leading-relaxed text-muted">
        It writes <span className="font-mono">ADMIN_ID</span>, an{" "}
        <span className="font-mono">ADMIN_PASSWORD_HASH</span> and a generated{" "}
        <span className="font-mono">AUTH_SECRET</span> to{" "}
        <span className="font-mono">.env.local</span>. Nothing is stored in the
        repository or the browser, and there is no default password.
      </p>
    </div>
  );
}

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin");

  return (
    <div className="flex min-h-[100svh] flex-col">
      <div className="shell flex items-center justify-between gap-4 border-b border-line py-4">
        <p className="label text-muted">Administrator</p>
        <Link href="/" className="label text-muted hover:text-ink">
          Return to portfolio ↗
        </Link>
      </div>

      <div className="shell flex flex-1 items-center py-16 md:py-24">
        <div className="grid w-full gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="label text-accent">Private area</p>
            <h1 className="mt-4 font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95] tracking-[-0.02em]">
              Sign in.
            </h1>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
              One administrator, configured on the server. Credentials are checked
              against a scrypt hash and compared in constant time; the session is a
              signed, HttpOnly cookie.
            </p>
            <p className="mt-6 max-w-sm text-xs leading-relaxed text-muted">
              There is no public registration, no account list to enumerate and no
              password reset by email. This route is excluded from search engines.
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {isAuthConfigured ? <LoginForm /> : <NotConfigured />}
          </div>
        </div>
      </div>
    </div>
  );
}
