/**
 * Generates supabase/seed.sql from content/site.ts.
 *
 * The local content file stays the readable, typed source; the seed file is a
 * mechanical export of it, so the database starts from exactly the copy the
 * site ships with. Re-running is safe: every statement upserts by primary key.
 *
 *   bun scripts/generate-seed.ts
 */

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  contact,
  explorations,
  journey,
  principles,
  projects,
  techCategories,
  technologies,
  type Contact,
} from "../content/site";

const target = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "supabase",
  "seed.sql",
);

const sqlText = (value: string | null) =>
  value === null ? "null" : `'${value.replace(/'/g, "''")}'`;

const sqlTextArray = (values: string[]) =>
  values.length === 0
    ? "'{}'::text[]"
    : `array[${values.map((value) => sqlText(value)).join(", ")}]::text[]`;

const sqlJson = (value: unknown) =>
  `'${JSON.stringify(value).replace(/'/g, "''")}'::jsonb`;

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

type Row = (string | number)[];

function upsert(
  table: string,
  columns: string[],
  rows: Row[],
  conflictTarget = "id",
): string {
  if (rows.length === 0) return "";

  const updates = columns.filter((column) => column !== conflictTarget);

  return [
    `insert into public.${table} (${columns.join(", ")})`,
    "values",
    rows.map((row) => `  (${row.join(", ")})`).join(",\n"),
    `on conflict (${conflictTarget}) do update set`,
    updates.map((column) => `  ${column} = excluded.${column}`).join(",\n") + ";",
    "",
  ].join("\n");
}

const journeyRows: Row[] = journey.map((entry, index) => [
  sqlText(`journey-${String(index + 1).padStart(2, "0")}`),
  sqlText(entry.title),
  sqlText(entry.tag),
  sqlText(entry.summary),
  sqlTextArray(entry.detail),
  index,
  "true",
]);

const principleRows: Row[] = principles.map((principle, index) => [
  sqlText(`principle-${String(index + 1).padStart(2, "0")}`),
  sqlText(principle.title),
  sqlText(principle.body),
  index,
  "true",
]);

const projectRows: Row[] = projects.map((project, index) => [
  sqlText(project.id),
  sqlText(project.index),
  sqlText(project.title),
  sqlText(project.discipline),
  sqlText(project.summary),
  sqlTextArray(project.stack),
  sqlText(project.status),
  sqlJson(project.links),
  sqlText(project.architecture),
  index,
  "true",
]);

const sectionRows: Row[] = projects.flatMap((project) =>
  project.sections.map((section, index) => [
    sqlText(`${project.id}-${slug(section.title)}`),
    sqlText(project.id),
    sqlText(section.title),
    sqlTextArray(section.body),
    sqlText(section.note ?? null),
    index,
    "true",
  ]),
);

const categoryRows: Row[] = techCategories.map((category, index) => [
  sqlText(slug(category.name)),
  sqlText(category.name),
  sqlText(category.description),
  index,
  "true",
]);

const technologyRows: Row[] = technologies.map((technology, index) => [
  sqlText(slug(technology.name)),
  sqlText(technology.name),
  sqlText(technology.category),
  `${sqlText(technology.status)}::public.tech_status`,
  sqlText(technology.note),
  sqlText(technology.project ?? null),
  index,
  "true",
]);

const explorationRows: Row[] = explorations.map((item, index) => [
  sqlText(`exploration-${String(index + 1).padStart(2, "0")}`),
  sqlText(item.label),
  sqlText(item.note),
  index,
  "true",
]);

const contactRows: Row[] = (
  ["email", "github", "linkedin", "resume"] as (keyof Contact)[]
).map((channel, index) => [
  sqlText(channel),
  sqlText(contact[channel]),
  index,
]);

const blocks = [
  upsert(
    "journey_entries",
    ["id", "title", "tag", "summary", "detail", "position", "published"],
    journeyRows,
  ),
  upsert(
    "principles",
    ["id", "title", "body", "position", "published"],
    principleRows,
  ),
  upsert(
    "projects",
    [
      "id",
      "index_label",
      "title",
      "discipline",
      "summary",
      "stack",
      "status",
      "links",
      "architecture",
      "position",
      "published",
    ],
    projectRows,
  ),
  upsert(
    "project_sections",
    [
      "id",
      "project_id",
      "title",
      "body",
      "note",
      "position",
      "published",
    ],
    sectionRows,
  ),
  upsert(
    "technology_categories",
    ["id", "name", "description", "position", "published"],
    categoryRows,
  ),
  upsert(
    "technologies",
    [
      "id",
      "name",
      "category",
      "status",
      "note",
      "project",
      "position",
      "published",
    ],
    technologyRows,
  ),
  upsert(
    "explorations",
    ["id", "label", "note", "position", "published"],
    explorationRows,
  ),
  upsert(
    "contact_links",
    ["channel", "value", "position"],
    contactRows,
    "channel",
  ),
].filter((block) => block !== "");

const header = [
  "-- Generated by scripts/generate-seed.ts from content/site.ts.",
  "-- Do not edit by hand: change content/site.ts, then regenerate.",
  "-- Apply after the schema migration. Re-running is safe (upsert by key).",
  "",
].join("\n");

writeFileSync(target, `${header}\n${blocks.join("\n")}`, "utf8");

const total = blocks.reduce(
  (count, block) => count + block.split("\n  (").length - 1,
  0,
);

console.log(`Wrote ${target} — ${total} rows across ${blocks.length} tables.`);
