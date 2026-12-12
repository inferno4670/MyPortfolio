import {
  FONT_CHOICES,
  type SettingsGroup,
} from "./settings";

/**
 * Field definitions for the admin editor.
 *
 * Every writable column is declared here, so the editor UI and the server
 * action share one allowlist. A table that is not in `TABLES` cannot be
 * written through the editor.
 */

export type FieldType =
  | "text"
  | "textarea"
  | "lines"
  | "number"
  | "boolean"
  | "select"
  | "color"
  | "links"
  | "image";

export type FieldDef = {
  name: string;
  label: string;
  /** Defaults to a single-line text input. */
  type?: FieldType;
  options?: readonly string[];
  hint?: string;
  wide?: boolean;
  mono?: boolean;
};

export type SettingsGroupDef = {
  label: string;
  description: string;
  tab: string;
  fields: FieldDef[];
};

export const SETTINGS_GROUPS: Record<SettingsGroup, SettingsGroupDef> = {
  identity: {
    label: "Identity",
    description: "Name, role and the details search engines read.",
    tab: "identity",
    fields: [
      { name: "name", label: "Full name" },
      { name: "shortName", label: "Monogram" },
      { name: "role", label: "Role line" },
      { name: "degree", label: "Degree" },
      { name: "institution", label: "Campus" },
      { name: "url", label: "Site URL", hint: "Used for metadata and the sitemap." },
      {
        name: "description",
        label: "Meta description",
        type: "textarea",
        wide: true,
      },
    ],
  },

  hero: {
    label: "Introduction",
    description: "The first screen: headline, intro and the four facts below it.",
    tab: "hero",
    fields: [
      { name: "eyebrow", label: "Eyebrow" },
      { name: "kicker", label: "Kicker (top right)" },
      { name: "line1", label: "Headline — line 1" },
      { name: "line2", label: "Headline — line 2" },
      { name: "accentWord", label: "Headline — accent word" },
      { name: "heroImage", label: "Hero image URL", type: "image", hint: "Optional. Leave empty for none." },
      { name: "intro", label: "Introduction paragraph", type: "textarea", wide: true },
      { name: "focus", label: "Focus" },
      { name: "building", label: "Currently building" },
      { name: "workingWith", label: "Working with" },
    ],
  },

  copy: {
    label: "Section copy",
    description: "The intro line of each chapter and the standing notes.",
    tab: "copy",
    fields: [
      { name: "journeyNote", label: "Journey — chapter note", type: "textarea" },
      { name: "journeyQuote", label: "Journey — pull quote", type: "textarea" },
      { name: "journeyAside", label: "Journey — aside", type: "textarea" },
      { name: "mindsetNote", label: "Mindset — chapter note", type: "textarea" },
      { name: "workNote", label: "Selected work — chapter note", type: "textarea" },
      { name: "universeNote", label: "Universe — chapter note", type: "textarea" },
      { name: "beyondNote", label: "Beyond — chapter note", type: "textarea" },
      { name: "connectNote", label: "Connect — chapter note", type: "textarea" },
      { name: "workFootnote", label: "Selected work — footnote", type: "textarea", wide: true },
      { name: "footerNote", label: "Footer line", wide: true },
    ],
  },

  appearance: {
    label: "Look and feel",
    description: "Typefaces, colour tokens and the logo. Colours accept any CSS colour.",
    tab: "appearance",
    fields: [
      { name: "displayFont", label: "Display font", type: "select", options: FONT_CHOICES.display },
      { name: "bodyFont", label: "Body font", type: "select", options: FONT_CHOICES.body },
      { name: "monoFont", label: "Mono font", type: "select", options: FONT_CHOICES.mono },
      { name: "logoMark", label: "Logo monogram", hint: "Used when no logo image is set." },
      { name: "logoImage", label: "Logo image URL", type: "image", hint: "Optional. Takes the place of the monogram." },
      { name: "colorPaper", label: "Background", type: "color" },
      { name: "colorInk", label: "Text", type: "color" },
      { name: "colorInkSoft", label: "Text, soft", type: "color" },
      { name: "colorMuted", label: "Muted text", type: "color" },
      { name: "colorLine", label: "Rules and borders", type: "color" },
      { name: "colorAccent", label: "Accent", type: "color" },
      { name: "colorNight", label: "Dark section background", type: "color" },
      { name: "colorNightLine", label: "Dark section borders", type: "color" },
      { name: "colorNightMuted", label: "Dark section muted text", type: "color" },
    ],
  },
};

export type TableSpec = {
  table: string;
  label: string;
  tab: string;
  pk: string;
  hasPosition: boolean;
  autoIdFrom?: string;
  titleField: string;
  description?: string;
  fields: FieldDef[];
};

const position: FieldDef = { name: "position", label: "Position", type: "number" };
const published: FieldDef = { name: "published", label: "Published", type: "boolean" };

export const TABLES: Record<string, TableSpec> = {
  journey_entries: {
    table: "journey_entries",
    label: "Journey entries",
    tab: "journey",
    pk: "id",
    hasPosition: true,
    autoIdFrom: "title",
    titleField: "title",
    description: "The timeline in chapter 02. Position sets the order.",
    fields: [
      { name: "id", label: "ID", hint: "Leave empty on a new entry to generate one." },
      { name: "tag", label: "Tag" },
      { name: "title", label: "Title" },
      { name: "summary", label: "Summary", type: "textarea", wide: true },
      { name: "detail", label: "Detail paragraphs", type: "lines", hint: "One paragraph per line.", wide: true },
      position,
      published,
    ],
  },

  principles: {
    table: "principles",
    label: "Mindset principles",
    tab: "principles",
    pk: "id",
    hasPosition: true,
    autoIdFrom: "title",
    titleField: "title",
    description: "Chapter 03. Each row is a numbered principle.",
    fields: [
      { name: "id", label: "ID" },
      { name: "title", label: "Title" },
      { name: "body", label: "Body", type: "textarea", wide: true },
      position,
      published,
    ],
  },

  projects: {
    table: "projects",
    label: "Case studies",
    tab: "projects",
    pk: "id",
    hasPosition: true,
    autoIdFrom: "title",
    titleField: "title",
    description:
      "Chapter 04. Architecture picks the diagram: `morphix` or `auction`.",
    fields: [
      { name: "id", label: "ID", hint: "Lowercase, stable. Sections refer to it." },
      { name: "index_label", label: "Index label" },
      { name: "title", label: "Title" },
      { name: "discipline", label: "Discipline line" },
      { name: "summary", label: "Summary", type: "textarea", wide: true },
      { name: "stack", label: "Stack", type: "lines", hint: "One item per line.", wide: true },
      { name: "status", label: "Status", hint: "Empty shows “pending confirmation”." },
      { name: "image", label: "Image URL", type: "image", hint: "Optional." },
      { name: "links", label: "Links", type: "links", hint: "One per line: Label | https://…", wide: true },
      { name: "architecture", label: "Architecture", type: "select", options: ["morphix", "auction"] },
      position,
      published,
    ],
  },

  project_sections: {
    table: "project_sections",
    label: "Case study sections",
    tab: "projects",
    pk: "id",
    hasPosition: true,
    autoIdFrom: "title",
    titleField: "title",
    description: "The accordions inside each case study. Link a section with a project ID.",
    fields: [
      { name: "id", label: "ID", hint: "Unique across all sections, e.g. morphix-overview." },
      { name: "project_id", label: "Project", type: "select", options: [] },
      { name: "title", label: "Section title" },
      { name: "body", label: "Paragraphs", type: "lines", hint: "One paragraph per line.", wide: true },
      { name: "note", label: "Note", type: "textarea", wide: true },
      position,
      published,
    ],
  },

  technology_categories: {
    table: "technology_categories",
    label: "Technology categories",
    tab: "tech",
    pk: "id",
    hasPosition: true,
    autoIdFrom: "name",
    titleField: "name",
    description: "The groups in chapter 05. Renaming a category updates its entries.",
    fields: [
      { name: "id", label: "ID" },
      { name: "name", label: "Name" },
      { name: "description", label: "Description", type: "textarea", wide: true },
      position,
      published,
    ],
  },

  technologies: {
    table: "technologies",
    label: "Technologies",
    tab: "tech",
    pk: "id",
    hasPosition: true,
    autoIdFrom: "name",
    titleField: "name",
    description: "Each entry has a state, never a percentage.",
    fields: [
      { name: "id", label: "ID" },
      { name: "name", label: "Name" },
      { name: "category", label: "Category", type: "select", options: [] },
      { name: "status", label: "Status", type: "select", options: ["Working", "Building", "Learning", "Exploring"] },
      { name: "note", label: "Note", type: "textarea", wide: true },
      { name: "project", label: "Project", hint: "Optional." },
      position,
      published,
    ],
  },

  explorations: {
    table: "explorations",
    label: "Beyond engineering",
    tab: "beyond",
    pk: "id",
    hasPosition: true,
    autoIdFrom: "label",
    titleField: "label",
    description: "Chapter 06: what is being explored next.",
    fields: [
      { name: "id", label: "ID" },
      { name: "label", label: "Label" },
      { name: "note", label: "Note", type: "textarea", wide: true },
      position,
      published,
    ],
  },

  contact_links: {
    table: "contact_links",
    label: "Contact links",
    tab: "contact",
    pk: "channel",
    hasPosition: true,
    titleField: "channel",
    description:
      "Chapter 07. Channels are fixed: email, github, linkedin, resume. Empty value shows a pending placeholder.",
    fields: [
      { name: "channel", label: "Channel", type: "select", options: ["email", "github", "linkedin", "resume"] },
      { name: "value", label: "Value", hint: "For email use the address; for the rest, a full URL.", wide: true },
      position,
    ],
  },
};

export const ADMIN_TABS = [
  { id: "overview", label: "Overview" },
  { id: "identity", label: "Identity" },
  { id: "hero", label: "Introduction" },
  { id: "copy", label: "Section copy" },
  { id: "appearance", label: "Look & feel" },
  { id: "journey", label: "Journey" },
  { id: "principles", label: "Mindset" },
  { id: "projects", label: "Case studies" },
  { id: "tech", label: "Technologies" },
  { id: "beyond", label: "Beyond" },
  { id: "contact", label: "Contact" },
] as const;

export function isAllowedImageTarget(value: string): boolean {
  return value === "logoImage" || value === "heroImage" || value === "library";
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
