import { unstable_cache } from "next/cache";
import { siteConfig } from "@/content/site";
import { getSupabaseClient } from "./supabase";

/**
 * Editable site settings.
 *
 * Stored in `public.site_settings` as one JSON object per group. Values that
 * are absent or invalid fall back to the defaults below, so the public site
 * always renders even if a row is missing or a column is malformed.
 */

export type SettingsGroup = "identity" | "hero" | "copy" | "appearance";

export type Identity = {
  name: string;
  shortName: string;
  role: string;
  description: string;
  degree: string;
  institution: string;
  url: string;
};

export type HeroCopy = {
  eyebrow: string;
  kicker: string;
  line1: string;
  line2: string;
  accentWord: string;
  intro: string;
  focus: string;
  building: string;
  workingWith: string;
  heroImage: string | null;
};

export type CopyBlock = {
  journeyNote: string;
  journeyQuote: string;
  journeyAside: string;
  mindsetNote: string;
  workNote: string;
  universeNote: string;
  beyondNote: string;
  connectNote: string;
  workFootnote: string;
  footerNote: string;
};

export type Appearance = {
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  logoMark: string;
  logoImage: string | null;
  colorPaper: string;
  colorInk: string;
  colorInkSoft: string;
  colorMuted: string;
  colorLine: string;
  colorAccent: string;
  colorNight: string;
  colorNightLine: string;
  colorNightMuted: string;
};

export type SiteSettings = {
  identity: Identity;
  hero: HeroCopy;
  copy: CopyBlock;
  appearance: Appearance;
  source: "supabase" | "local";
};

export const defaultIdentity: Identity = {
  name: siteConfig.name,
  shortName: siteConfig.shortName,
  role: siteConfig.role,
  description: siteConfig.description,
  degree: siteConfig.degree,
  institution: siteConfig.institution,
  url: siteConfig.url,
};

export const defaultHero: HeroCopy = {
  eyebrow: "Engineering portfolio — 2026",
  kicker: "Backend · Cloud · Distributed systems",
  line1: "Rehan",
  line2: "Aslam",
  accentWord: "Khan",
  intro:
    "I build software from the data model outward — Python and FastAPI services, PostgreSQL underneath, containers around them. Currently studying Electrical and Computer Engineering, working toward cloud engineering and, eventually, distributed systems.",
  focus: "Backend engineering, cloud, systems",
  building: "Morphix / Tech Auction",
  workingWith: "Python · FastAPI · SQL · PostgreSQL · Docker",
  heroImage: null,
};

export const defaultCopy: CopyBlock = {
  journeyNote:
    "Education, the move toward backend engineering, and the two projects that shaped how I work.",
  journeyQuote:
    "A timeline without invented dates — only the work that actually happened, in the order it happened.",
  journeyAside:
    "Electrical engineering taught me constraints. Computer engineering gave me a place to build with them.",
  mindsetNote:
    "How I approach a problem before choosing a tool, and what I consider finished.",
  workNote:
    "Two projects, deliberately different in shape: one begins with a sensor, the other with a permission model.",
  universeNote:
    "An inventory with honest states: working, building, learning, exploring. No percentages.",
  beyondNote:
    "The direction outside the current stack — where the next few years are pointed.",
  connectNote: "Email, GitHub, LinkedIn and the résumé — once confirmed.",
  workFootnote:
    "Only verified project information is published. Specific components, outcomes, links and media remain marked as pending until the owner confirms them — nothing here is invented to fill a layout.",
  footerNote: "Editorial engineering portfolio",
};

export const defaultAppearance: Appearance = {
  displayFont: "Instrument Serif",
  bodyFont: "Inter",
  monoFont: "JetBrains Mono",
  logoMark: "RAK",
  logoImage: null,
  colorPaper: "#f4f1e9",
  colorInk: "#17160f",
  colorInkSoft: "#34322a",
  colorMuted: "#6e6a5e",
  colorLine: "#d4cebd",
  colorAccent: "#a8431f",
  colorNight: "#12140f",
  colorNightLine: "#2e3128",
  colorNightMuted: "#9ba08e",
};

export const defaultSettings: SiteSettings = {
  identity: defaultIdentity,
  hero: defaultHero,
  copy: defaultCopy,
  appearance: defaultAppearance,
  source: "local",
};

/* ------------------------------------------------------------------ */
/* Fonts                                                               */
/* ------------------------------------------------------------------ */

export const FONT_CHOICES = {
  display: [
    "Instrument Serif",
    "Playfair Display",
    "Cormorant Garamond",
    "DM Serif Display",
    "Libre Baskerville",
    "Fraunces",
    "Space Grotesk",
    "Archivo",
  ],
  body: [
    "Inter",
    "Manrope",
    "Work Sans",
    "Public Sans",
    "Karla",
    "Source Sans 3",
    "IBM Plex Sans",
    "Archivo",
  ],
  mono: [
    "JetBrains Mono",
    "IBM Plex Mono",
    "Space Mono",
    "Roboto Mono",
    "Fira Code",
  ],
} as const;

/** Served from the bundled @fontsource packages, so no network request. */
export const BUNDLED_FONTS = new Set(["Instrument Serif", "Inter", "JetBrains Mono"]);

const FONT_FALLBACKS = {
  display: '"Iowan Old Style", "Palatino Linotype", Georgia, serif',
  body: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: 'ui-monospace, "SFMono-Regular", Menlo, monospace',
} as const;

export function fontStack(kind: keyof typeof FONT_FALLBACKS, family: string): string {
  const name = family.trim() || FONT_CHOICES[kind][0];
  return `"${name}", ${FONT_FALLBACKS[kind]}`;
}

/** A Google Fonts URL for a family, or null when the font is bundled. */
export function googleFontUrl(family: string): string | null {
  const name = family.trim();
  if (!name || BUNDLED_FONTS.has(name)) return null;

  const query = `${name.replace(/\s+/g, "+")}:wght@400;700`;
  return `https://fonts.googleapis.com/css2?family=${query}&display=swap`;
}

/* ------------------------------------------------------------------ */
/* Reading                                                             */
/* ------------------------------------------------------------------ */

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Copy only keys that exist in the defaults and match the default's type, so a
 * hand-edited JSON row can never change the shape the components expect.
 */
function mergeGroup<T extends Record<string, unknown>>(defaults: T, incoming: unknown): T {
  if (!isRecord(incoming)) return defaults;

  const merged: Record<string, unknown> = { ...defaults };

  for (const [key, fallback] of Object.entries(defaults)) {
    const value = incoming[key];

    if (typeof fallback === "string") {
      if (typeof value === "string" && value.trim() !== "") merged[key] = value;
      continue;
    }

    if (fallback === null) {
      if (typeof value === "string") merged[key] = value.trim() === "" ? null : value.trim();
    }
  }

  return merged as T;
}

async function readSupabaseSettings(): Promise<SiteSettings | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase.from("site_settings").select("key,value");

  if (error) {
    console.warn(`[settings] Supabase read failed: ${error.message}`);
    return null;
  }

  const rows = new Map<string, unknown>(
    (data ?? []).map((row) => [String((row as { key: string }).key), (row as { value: unknown }).value]),
  );

  return {
    identity: mergeGroup(defaultIdentity, rows.get("identity")),
    hero: mergeGroup(defaultHero, rows.get("hero")),
    copy: mergeGroup(defaultCopy, rows.get("copy")),
    appearance: mergeGroup(defaultAppearance, rows.get("appearance")),
    source: "supabase",
  };
}

const loadSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    try {
      const remote = await readSupabaseSettings();
      if (remote) return remote;
    } catch (error) {
      console.warn("[settings] Supabase read threw; using defaults.", error);
    }
    return defaultSettings;
  },
  ["site-settings"],
  { revalidate: 300, tags: ["site-settings"] },
);

export async function getSiteSettings(): Promise<SiteSettings> {
  return loadSettings();
}

/** Uncached read for the admin editor, so a save is visible immediately. */
export async function readSettingsFresh(): Promise<SiteSettings> {
  try {
    const remote = await readSupabaseSettings();
    if (remote) return remote;
  } catch (error) {
    console.warn("[settings] Fresh read threw; using defaults.", error);
  }
  return defaultSettings;
}
