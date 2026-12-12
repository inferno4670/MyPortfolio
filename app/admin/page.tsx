import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TableEditor } from "@/components/admin/row-editor";
import { SettingsForm } from "@/components/admin/settings-form";
import { UploadForm } from "@/components/admin/upload-form";
import { readAdminData, readMediaLibrary } from "@/lib/admin-data";
import { ADMIN_TABS, SETTINGS_GROUPS, TABLES } from "@/lib/admin-schema";
import { getAdminSession } from "@/lib/auth";
import { readSettingsFresh, type SettingsGroup } from "@/lib/settings";
import { deleteLibraryImage, removeSettingImage, signOut } from "./actions";

export const metadata: Metadata = {
  title: "Administrator",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const TAB_TABLES: Record<string, string[]> = {
  journey: ["journey_entries"],
  principles: ["principles"],
  projects: ["projects", "project_sections"],
  tech: ["technology_categories", "technologies"],
  beyond: ["explorations"],
  contact: ["contact_links"],
};

const isSettingsTab = (value: string): value is SettingsGroup =>
  value in SETTINGS_GROUPS;

function Notice({ tone, children }: { tone: "saved" | "error"; children: React.ReactNode }) {
  return (
    <p
      role="status"
      className={`label border-l-2 px-3 py-2 leading-relaxed ${
        tone === "error"
          ? "border-accent text-accent"
          : "border-ink text-ink"
      }`}
    >
      {children}
    </p>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const params = await searchParams;
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;

  const requested = first(params.tab) ?? "overview";
  const tab = ADMIN_TABS.find((entry) => entry.id === requested)?.id ?? "overview";
  const saved = first(params.saved);
  const error = first(params.error);
  const uploaded = first(params.uploaded);

  const settings = await readSettingsFresh();
  const data = await readAdminData();
  const mediaFiles = tab === "appearance" ? await readMediaLibrary() : [];

  const tabCounts = Object.fromEntries(
    Object.keys(TABLES).map((name) => [name, data?.rows[name]?.length ?? 0]),
  );

  let content: React.ReactNode = null;

  if (tab === "overview") {
    content = (
      <div className="space-y-10">
        <div>
          <p className="label text-accent">Overview</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-[0.98]">
            Edit the portfolio.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Each tab writes straight to the content store. The public site
            refreshes within a few seconds after a save; absolute times inside
            pages are rebuilt on the next request.
          </p>
        </div>

        <dl className="grid gap-6 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="label text-muted">Administrator</dt>
            <dd className="mt-1.5 text-sm">{session.subject}</dd>
          </div>
          <div>
            <dt className="label text-muted">Content store</dt>
            <dd className="mt-1.5 text-sm">
              {data ? "Supabase — writable" : "Not writable — key missing"}
            </dd>
          </div>
          <div>
            <dt className="label text-muted">Settings source</dt>
            <dd className="mt-1.5 text-sm">
              {settings.source === "supabase" ? "Supabase" : "Local defaults"}
            </dd>
          </div>
          <div>
            <dt className="label text-muted">Session expires</dt>
            <dd className="mt-1.5 font-mono text-xs">
              {new Date(session.expiresAt * 1000).toISOString().slice(0, 16).replace("T", " ")} UTC
            </dd>
          </div>
        </dl>

        <div className="grid gap-3 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {ADMIN_TABS.filter((entry) => entry.id !== "overview").map((entry) => (
            <Link
              key={entry.id}
              href={`/admin?tab=${entry.id}`}
              className="group flex items-baseline justify-between gap-3 border border-line px-4 py-3 transition-colors hover:border-ink"
            >
              <span className="text-sm text-ink">{entry.label}</span>
              <span className="label text-muted group-hover:text-accent">
                {entry.id in TAB_TABLES
                  ? `${TAB_TABLES[entry.id].reduce((total, name) => total + (tabCounts[name] ?? 0), 0)}`
                  : "edit"}
              </span>
            </Link>
          ))}
        </div>

        {data ? null : (
          <Notice tone="error">
            Add SUPABASE_SERVICE_ROLE_KEY to .env.local and restart the server to
            turn on writing. Nothing can be saved without it.
          </Notice>
        )}
      </div>
    );
  } else if (isSettingsTab(tab)) {
    content = (
      <div className="space-y-8">
        <SettingsForm
          group={tab}
          values={settings[tab] as unknown as Record<string, unknown>}
        />

        {tab === "appearance" ? (
          <section className="border-t border-line pt-6">
            <h2 className="font-display text-2xl leading-tight">Images</h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
              Uploads go to the public{" "}
              <span className="font-mono text-xs">media</span> bucket. The logo and
              hero uploads apply at once; a library upload gives you a link to paste
              into any image field.
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              <span className="label text-ink">What is the image library? </span>
              It is the store for all uploaded images. A library upload saves the
              file there and gives you a public link. Paste that link into the
              logo, hero, or a project image field to use it. Files you no longer
              need can be deleted from the list below.
            </p>
            <div className="mt-5 grid gap-3 lg:grid-cols-3">
              <UploadForm target="logoImage" label="Logo image" tab={tab} />
              <UploadForm target="heroImage" label="Hero image" tab={tab} />
              <UploadForm
                target="library"
                label="Image library"
                tab={tab}
                hint="Returns a public link."
              />
            </div>

            {uploaded ? (
              <div className="mt-4 border border-line p-4">
                <p className="label text-muted">Uploaded image link</p>
                <input
                  readOnly
                  value={uploaded}
                  className="mt-1.5 w-full border border-line bg-paper px-2.5 py-2 font-mono text-xs text-ink"
                />
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Paste this link into the logo, hero, or project image field,
                  then save that section.
                </p>
              </div>
            ) : null}

            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {settings.appearance.logoImage ? (
                <div className="border border-line p-4">
                  <p className="label text-muted">Current logo image</p>
                  <div className="mt-2 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={settings.appearance.logoImage}
                      alt=""
                      className="h-16 w-16 border border-line bg-paper object-contain"
                    />
                    <form action={removeSettingImage.bind(null, "appearance", "logoImage")}>
                      <input type="hidden" name="__tab" value={tab} />
                      <button
                        type="submit"
                        className="label border border-line px-3 py-2 text-accent transition-colors hover:border-accent"
                      >
                        Remove logo image
                      </button>
                    </form>
                  </div>
                </div>
              ) : null}
              {settings.hero.heroImage ? (
                <div className="border border-line p-4">
                  <p className="label text-muted">Current hero image</p>
                  <div className="mt-2 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={settings.hero.heroImage}
                      alt=""
                      className="h-16 w-16 border border-line bg-paper object-contain"
                    />
                    <form action={removeSettingImage.bind(null, "hero", "heroImage")}>
                      <input type="hidden" name="__tab" value={tab} />
                      <button
                        type="submit"
                        className="label border border-line px-3 py-2 text-accent transition-colors hover:border-accent"
                      >
                        Remove hero image
                      </button>
                    </form>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-8 border-t border-line pt-5">
              <h3 className="font-display text-xl leading-tight">All stored images</h3>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                Every file in the media bucket. Delete removes the file for good.
                An image in use as the logo, hero, or a project image cannot be
                deleted here until you remove it there first.
              </p>
              {mediaFiles.length === 0 ? (
                <p className="mt-4 text-sm text-muted">No images stored yet.</p>
              ) : (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {mediaFiles.map((file) => {
                    const inUse =
                      file.url === settings.appearance.logoImage ||
                      file.url === settings.hero.heroImage ||
                      (data?.rows.projects ?? []).some((row) => row.image === file.url);
                    return (
                      <li key={file.name} className="border border-line p-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={file.url}
                          alt=""
                          className="h-28 w-full border border-line bg-paper object-contain"
                        />
                        <p className="mt-2 break-all font-mono text-[0.6875rem] leading-snug text-muted">
                          {file.name}
                        </p>
                        {inUse ? (
                          <p className="label mt-2 text-accent">In use</p>
                        ) : (
                          <form action={deleteLibraryImage.bind(null, file.name)} className="mt-2">
                            <input type="hidden" name="__tab" value={tab} />
                            <button
                              type="submit"
                              className="label border border-line px-3 py-2 text-accent transition-colors hover:border-accent"
                            >
                              Delete image
                            </button>
                          </form>
                        )}
                        <input
                          readOnly
                          value={file.url}
                          aria-label={`Public link for ${file.name}`}
                          className="mt-2 w-full border border-line bg-paper px-2 py-1.5 font-mono text-[0.625rem] text-ink"
                        />
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        ) : null}
      </div>
    );
  } else {
    const names = TAB_TABLES[tab] ?? [];

    if (!data) {
      content = (
        <Notice tone="error">
          Add SUPABASE_SERVICE_ROLE_KEY to .env.local and restart the server to
          turn on writing. Nothing can be saved without it.
        </Notice>
      );
    } else {
      content = (
        <div className="space-y-12">
          {names.map((name) => (
            <TableEditor
              key={name}
              spec={TABLES[name]}
              rows={data.rows[name] ?? []}
              tab={tab}
              options={{ project_id: data.projectIds, category: data.categoryNames }}
            />
          ))}
        </div>
      );
    }
  }

  return (
    <div className="flex min-h-[100svh] flex-col">
      <div className="shell flex items-center justify-between gap-4 border-b border-line py-4">
        <p className="label text-muted">Private area</p>
        <div className="flex items-center gap-5">
          <Link href="/" className="label text-muted hover:text-ink">
            View portfolio ↗
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="label border border-line px-3 py-2 transition-colors hover:border-ink"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      <nav aria-label="Editor sections" className="border-b border-line">
        <div className="shell flex min-w-0 gap-x-5 gap-y-2 overflow-x-auto py-3">
          {ADMIN_TABS.map((entry) => {
            const active = entry.id === tab;
            return (
              <Link
                key={entry.id}
                href={`/admin?tab=${entry.id}`}
                aria-current={active ? "page" : undefined}
                className={`label shrink-0 border-b pb-1 transition-colors ${
                  active
                    ? "border-accent text-accent"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {entry.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="shell flex-1 py-10">
        {saved ? (
          <div className="mb-6">
            <Notice tone="saved">Saved — {saved}</Notice>
          </div>
        ) : null}
        {error ? (
          <div className="mb-6">
            <Notice tone="error">{error}</Notice>
          </div>
        ) : null}

        {content}
      </div>
    </div>
  );
}
