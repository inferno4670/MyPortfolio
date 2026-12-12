import { getAdminClient } from "./supabase-admin";
import { TABLES } from "./admin-schema";

/**
 * Full read of every editable table, including unpublished rows.
 * Uses the service role client, so it must only run behind the admin guard.
 */

export type EditableRow = Record<string, unknown>;

export type AdminData = {
  rows: Record<string, EditableRow[]>;
  projectIds: string[];
  categoryNames: string[];
};

export async function readAdminData(): Promise<AdminData | null> {
  const supabase = getAdminClient();
  if (!supabase) return null;

  const names = Object.keys(TABLES);

  const results = await Promise.all(
    names.map((name) =>
      supabase.from(name).select("*").order("position", { ascending: true }),
    ),
  );

  const rows: Record<string, EditableRow[]> = {};
  results.forEach((result, index) => {
    if (result.error) {
      console.warn(`[admin] read ${names[index]} failed: ${result.error.message}`);
      rows[names[index]] = [];
      return;
    }
    rows[names[index]] = (result.data ?? []) as EditableRow[];
  });

  return {
    rows,
    projectIds: (rows.projects ?? []).map((row) => String(row.id)),
    categoryNames: (rows.technology_categories ?? []).map((row) => String(row.name)),
  };
}

export type MediaFile = {
  name: string;
  url: string;
};

/** All files in the public media bucket, newest first. */
export async function readMediaLibrary(): Promise<MediaFile[]> {
  const supabase = getAdminClient();
  if (!supabase) return [];

  const { data, error } = await supabase.storage
    .from("media")
    .list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });

  if (error || !data) {
    if (error) console.warn(`[admin] media list failed: ${error.message}`);
    return [];
  }

  return data
    .filter((entry) => entry.id && entry.name && !entry.name.endsWith("/"))
    .map((entry) => ({
      name: entry.name,
      url: supabase.storage.from("media").getPublicUrl(entry.name).data.publicUrl,
    }));
}
