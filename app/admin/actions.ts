"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { endSession, getAdminSession } from "@/lib/auth";
import {
  SETTINGS_GROUPS,
  TABLES,
  isAllowedImageTarget,
  slugify,
  type FieldDef,
} from "@/lib/admin-schema";
import { readSettingsFresh, type SettingsGroup } from "@/lib/settings";
import { getAdminClient } from "@/lib/supabase-admin";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

async function requireAdmin(): Promise<void> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
}

function back(tab: string, params: Record<string, string> = {}): string {
  const query = new URLSearchParams({ tab, ...params });
  return `/admin?${query.toString()}`;
}

function refreshPublicSite(): void {
  revalidateTag("site-content");
  revalidateTag("site-settings");
  revalidatePath("/", "layout");
}

function sanitizeColor(value: string): string | null {
  const candidate = value.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(candidate)) return candidate;
  if (/^(rgb|hsl|oklch|oklab)\([0-9a-zA-Z%,.\s/]+\)$/.test(candidate)) return candidate;
  if (/^[a-zA-Z]{3,20}$/.test(candidate)) return candidate;
  return null;
}

function parseLinks(text: string): { label: string; href: string }[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => {
      const [label, href] = line.split("|").map((part) => part.trim());
      if (!label || !href) return [];
      return [{ label, href }];
    });
}

function readField(field: FieldDef, formData: FormData): unknown {
  if (field.type === "boolean") return formData.get(field.name) === "on";

  const raw = formData.get(field.name);
  const text = typeof raw === "string" ? raw.trim() : "";

  switch (field.type) {
    case "number": {
      const parsed = Number.parseInt(text, 10);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    case "lines":
      return text ? text.split("\n").map((line) => line.trim()).filter(Boolean) : [];
    case "links":
      return parseLinks(text);
    case "color": {
      const color = sanitizeColor(text);
      return color ?? undefined;
    }
    case "select": {
      // Dynamic option lists (categories) pass no options here; fixed lists
      // must match one of their values.
      if (field.options && field.options.length > 0 && !field.options.includes(text)) {
        return undefined;
      }
      return text;
    }
    default:
      return text === "" ? null : text;
  }
}

/* ------------------------------------------------------------------ */
/* Session                                                             */
/* ------------------------------------------------------------------ */

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ */
/* Settings groups                                                     */
/* ------------------------------------------------------------------ */

export async function saveSettings(
  group: SettingsGroup,
  formData: FormData,
): Promise<void> {
  await requireAdmin();

  const definition = SETTINGS_GROUPS[group];
  if (!definition) redirect("/admin?tab=overview");

  const client = getAdminClient();
  if (!client) {
    redirect(back(definition.tab, { error: "The Supabase service key is not configured. Writes are disabled." }));
  }

  const current = (await readSettingsFresh())[group] as Record<string, unknown>;
  const next: Record<string, unknown> = { ...current };

  for (const field of definition.fields) {
    const parsed = readField(field, formData);

    if (parsed === undefined) continue;
    if (field.type === "select" && !parsed) continue;

    if (field.name.endsWith("Image")) {
      next[field.name] = parsed === null || parsed === "" ? null : parsed;
      continue;
    }

    if (parsed === null) continue;
    next[field.name] = parsed;
  }

  const { error } = await client
    .from("site_settings")
    .upsert({ key: group, value: next }, { onConflict: "key" });

  if (error) {
    redirect(back(definition.tab, { error: `Save failed: ${error.message}` }));
  }

  refreshPublicSite();
  redirect(back(definition.tab, { saved: definition.label }));
}

/* ------------------------------------------------------------------ */
/* Content tables                                                      */
/* ------------------------------------------------------------------ */

export async function saveRow(table: string, formData: FormData): Promise<void> {
  await requireAdmin();

  const spec = TABLES[table];
  const tab = String(formData.get("__tab") ?? "overview");
  if (!spec) redirect(back(tab, { error: "Unknown table." }));

  const client = getAdminClient();
  if (!client) {
    redirect(back(tab, { error: "The Supabase service key is not configured. Writes are disabled." }));
  }

  const payload: Record<string, unknown> = {};

  for (const field of spec.fields) {
    if (field.name === spec.pk) continue;
    const parsed = readField(field, formData);

    if (field.name === "published") {
      payload[field.name] = parsed;
      continue;
    }

    if (parsed === undefined) continue;

    if (parsed === null) {
      payload[field.name] = field.name === "note" || field.name === "status" || field.name === "image" || field.name === "value" ? null : "";
      continue;
    }

    payload[field.name] = parsed;
  }

  let key = String(formData.get(spec.pk) ?? "").trim();

  if (!key && spec.autoIdFrom) {
    key = slugify(String(payload[spec.autoIdFrom] ?? ""));
  }
  if (!key) {
    key = `${spec.table.replace(/_/g, "-")}-${Date.now()}`;
  }

  payload[spec.pk] = key;

  const { error } = await client.from(table).upsert(payload, { onConflict: spec.pk });

  if (error) {
    redirect(back(tab, { error: `${spec.label}: ${error.message}` }));
  }

  refreshPublicSite();
  redirect(back(tab, { saved: `${spec.label}: ${key}` }));
}

export async function deleteRow(table: string, key: string, formData: FormData): Promise<void> {
  await requireAdmin();

  const spec = TABLES[table];
  const tab = String(formData.get("__tab") ?? spec?.tab ?? "overview");
  if (!spec) redirect(back(tab, { error: "Unknown table." }));

  const client = getAdminClient();
  if (!client) {
    redirect(back(tab, { error: "The Supabase service key is not configured. Writes are disabled." }));
  }

  const { error } = await client.from(table).delete().eq(spec.pk, key);

  if (error) {
    redirect(back(tab, { error: `Delete failed: ${error.message}` }));
  }

  refreshPublicSite();
  redirect(back(tab, { saved: "Row deleted." }));
}

export async function moveRow(
  table: string,
  key: string,
  direction: "up" | "down",
  formData: FormData,
): Promise<void> {
  await requireAdmin();

  const spec = TABLES[table];
  const tab = String(formData.get("__tab") ?? spec?.tab ?? "overview");
  if (!spec || !spec.hasPosition) redirect(back(tab, { error: "This table cannot be reordered." }));

  const client = getAdminClient();
  if (!client) {
    redirect(back(tab, { error: "The Supabase service key is not configured. Writes are disabled." }));
  }

  const { data, error } = await client
    .from(table)
    .select(`${spec.pk},position`)
    .order("position", { ascending: true })
    .order(spec.pk, { ascending: true });

  if (error || !data) {
    redirect(back(tab, { error: `Reorder failed: ${error?.message ?? "no rows"}` }));
  }

  const rows = data as unknown as Record<string, unknown>[];
  const index = rows.findIndex((row) => String(row[spec.pk]) === key);
  const swapWith = direction === "up" ? index - 1 : index + 1;

  if (index < 0 || swapWith < 0 || swapWith >= rows.length) {
    redirect(back(tab, { saved: "Already at the edge of the list." }));
  }

  const currentRow = rows[index];
  const neighbourRow = rows[swapWith];

  const currentPosition = Number(currentRow.position ?? index);
  const neighbourPosition = Number(neighbourRow.position ?? swapWith);

  await client
    .from(table)
    .update({ position: neighbourPosition })
    .eq(spec.pk, String(currentRow[spec.pk]));
  await client
    .from(table)
    .update({ position: currentPosition })
    .eq(spec.pk, String(neighbourRow[spec.pk]));

  refreshPublicSite();
  redirect(back(tab, { saved: "Order updated." }));
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

function imageTargets() {
  return { logoImage: "appearance", heroImage: "hero" } as const;
}

export async function uploadImage(formData: FormData): Promise<void> {
  await requireAdmin();

  const target = String(formData.get("target") ?? "library");
  const tab = String(formData.get("__tab") ?? "appearance");
  const file = formData.get("file");

  // The target becomes part of the storage path, so it must be one of the
  // three known values and never a caller-supplied path.
  if (!isAllowedImageTarget(target)) {
    redirect(back(tab, { error: "Unknown upload target." }));
  }

  const client = getAdminClient();
  if (!client) {
    redirect(back(tab, { error: "The Supabase service key is not configured. Uploads are disabled." }));
  }

  if (!(file instanceof File) || file.size === 0) {
    redirect(back(tab, { error: "Choose an image file first." }));
  }

  const extension =
    (file.name.split(".").pop() ?? "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
  const path = `${target}-${Date.now()}.${extension}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  const { error } = await client.storage.from("media").upload(path, bytes, {
    contentType: file.type || "image/png",
    cacheControl: "3600",
    upsert: false,
  });

  if (error) {
    redirect(back(tab, { error: `Upload failed: ${error.message}` }));
  }

  const publicUrl = client.storage.from("media").getPublicUrl(path).data.publicUrl;

  if (target === "logoImage" || target === "heroImage") {
    const group = imageTargets()[target];
    const current = (await readSettingsFresh())[group] as Record<string, unknown>;
    await client
      .from("site_settings")
      .upsert({ key: group, value: { ...current, [target]: publicUrl } }, { onConflict: "key" });
    refreshPublicSite();
    redirect(back(tab, { saved: "Image uploaded and applied." }));
  }

  redirect(back(tab, { uploaded: publicUrl }));
}

function mediaPathFromUrl(url: string): string | null {
  const marker = "/storage/v1/object/public/media/";
  const index = url.indexOf(marker);
  if (index < 0) return null;
  const rest = url.slice(index + marker.length);
  if (!rest) return null;
  try {
    return decodeURIComponent(rest.split("?")[0]);
  } catch {
    return rest.split("?")[0];
  }
}

export async function removeSettingImage(
  group: SettingsGroup,
  field: string,
  formData: FormData,
): Promise<void> {
  await requireAdmin();

  const definition = SETTINGS_GROUPS[group];
  if (!definition || (field !== "logoImage" && field !== "heroImage")) {
    redirect("/admin?tab=overview");
  }

  const tab = String(formData.get("__tab") ?? definition.tab);
  const client = getAdminClient();
  if (!client) {
    redirect(back(tab, { error: "The Supabase service key is not configured." }));
  }

  const current = (await readSettingsFresh())[group] as Record<string, unknown>;
  const oldUrl = typeof current[field] === "string" ? current[field] : "";

  const { error } = await client
    .from("site_settings")
    .upsert({ key: group, value: { ...current, [field]: null } }, { onConflict: "key" });

  if (error) {
    redirect(back(tab, { error: `Remove failed: ${error.message}` }));
  }

  const oldPath = mediaPathFromUrl(oldUrl);
  if (oldPath) {
    await client.storage.from("media").remove([oldPath]);
  }

  refreshPublicSite();
  redirect(back(tab, { saved: "Image removed." }));
}

export async function deleteLibraryImage(
  path: string,
  formData: FormData,
): Promise<void> {
  await requireAdmin();

  const tab = String(formData.get("__tab") ?? "appearance");
  const client = getAdminClient();
  if (!client) {
    redirect(back(tab, { error: "The Supabase service key is not configured." }));
  }

  if (!path || path.includes("..") || path.startsWith("/")) {
    redirect(back(tab, { error: "Invalid image." }));
  }

  const url = client.storage.from("media").getPublicUrl(path).data.publicUrl;

  const settings = await readSettingsFresh();
  const inUse =
    settings.appearance.logoImage === url || settings.hero.heroImage === url;

  const { data: projectRows } = await client.from("projects").select("id,image");
  const usedByProject = (projectRows ?? []).some(
    (row) => (row as { image?: string | null }).image === url,
  );

  if (inUse || usedByProject) {
    redirect(
      back(tab, {
        error: "This image is in use. Remove it from the logo, hero or project first.",
      }),
    );
  }

  const { error } = await client.storage.from("media").remove([path]);

  if (error) {
    redirect(back(tab, { error: `Delete failed: ${error.message}` }));
  }

  refreshPublicSite();
  redirect(back(tab, { saved: "Image deleted from the library." }));
}

export async function clearProjectImage(projectId: string, formData: FormData): Promise<void> {
  await requireAdmin();
  const tab = String(formData.get("__tab") ?? "projects");
  const client = getAdminClient();
  if (!client) redirect(back(tab, { error: "The Supabase service key is not configured." }));
  const { error } = await client.from("projects").update({ image: null }).eq("id", projectId);
  if (error) redirect(back(tab, { error: `Remove failed: ${error.message}` }));
  refreshPublicSite();
  redirect(back(tab, { saved: "Project image removed." }));
}
