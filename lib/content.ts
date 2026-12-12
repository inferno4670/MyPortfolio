import { unstable_cache } from "next/cache";
import {
  contact as localContact,
  explorations as localExplorations,
  journey as localJourney,
  principles as localPrinciples,
  projects as localProjects,
  techCategories as localTechCategories,
  technologies as localTechnologies,
  type Contact,
  type Exploration,
  type JourneyEntry,
  type Principle,
  type Project,
  type ProjectSection,
  type TechCategory,
  type Technology,
  type TechStatus,
} from "@/content/site";
import { getSupabaseClient } from "./supabase";

export type ContentSource = "supabase" | "local";

export type SiteContent = {
  journey: JourneyEntry[];
  principles: Principle[];
  projects: Project[];
  techCategories: TechCategory[];
  technologies: Technology[];
  explorations: Exploration[];
  contact: Contact;
  source: ContentSource;
};

/**
 * The local file is the checked-in fallback. It is used when Supabase is not
 * configured, is unreachable, or has not been seeded yet, so the site can
 * always render and a database problem never becomes a blank page.
 */
export const localContent: SiteContent = {
  journey: localJourney,
  principles: localPrinciples,
  projects: localProjects,
  techCategories: localTechCategories,
  technologies: localTechnologies,
  explorations: localExplorations,
  contact: localContact,
  source: "local",
};

/* ------------------------------------------------------------------ */
/* Row shapes — mirrors supabase/migrations                            */
/* ------------------------------------------------------------------ */

type JourneyRow = {
  id: string;
  title: string;
  tag: string;
  summary: string;
  detail: string[] | null;
};

type PrincipleRow = { id: string; title: string; body: string };

type SectionRow = {
  id: string;
  title: string;
  body: string[] | null;
  note: string | null;
  position: number;
};

type ProjectRow = {
  id: string;
  index_label: string;
  title: string;
  discipline: string;
  summary: string;
  stack: string[] | null;
  status: string | null;
  image: string | null;
  links: unknown;
  architecture: string;
  project_sections: SectionRow[] | null;
};

type CategoryRow = { name: string; description: string };

type TechnologyRow = {
  name: string;
  category: string;
  status: string;
  note: string;
  project: string | null;
};

type ExplorationRow = { label: string; note: string };

type ContactRow = { channel: string; value: string | null };

/* ------------------------------------------------------------------ */
/* Mapping                                                             */
/* ------------------------------------------------------------------ */

const TECH_STATUSES: TechStatus[] = [
  "Working",
  "Building",
  "Learning",
  "Exploring",
];

function toTechStatus(value: string): TechStatus {
  return TECH_STATUSES.find((status) => status === value) ?? "Learning";
}

function toArchitecture(value: string): Project["architecture"] {
  return value === "auction" ? "auction" : "morphix";
}

function toLinks(value: unknown): Project["links"] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (typeof entry !== "object" || entry === null) return [];
    const { label, href } = entry as { label?: unknown; href?: unknown };
    if (typeof label !== "string" || typeof href !== "string") return [];
    return [{ label, href }];
  });
}

function toSections(rows: SectionRow[] | null): ProjectSection[] {
  return (rows ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((row) => ({
      title: row.title,
      body: row.body ?? [],
      ...(row.note ? { note: row.note } : {}),
    }));
}

async function readSupabase(): Promise<SiteContent | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const [journeyRes, principlesRes, projectsRes, categoriesRes, technologiesRes, explorationsRes, contactRes] =
    await Promise.all([
      supabase
        .from("journey_entries")
        .select("id,title,tag,summary,detail")
        .eq("published", true)
        .order("position"),
      supabase
        .from("principles")
        .select("id,title,body")
        .eq("published", true)
        .order("position"),
      supabase
        .from("projects")
        .select(
          "id,index_label,title,discipline,summary,stack,status,image,links,architecture,project_sections(title,body,note,position)",
        )
        .eq("published", true)
        .order("position")
        .order("position", { referencedTable: "project_sections" }),
      supabase
        .from("technology_categories")
        .select("name,description")
        .eq("published", true)
        .order("position"),
      supabase
        .from("technologies")
        .select("name,category,status,note,project")
        .eq("published", true)
        .order("position"),
      supabase
        .from("explorations")
        .select("label,note")
        .eq("published", true)
        .order("position"),
      supabase.from("contact_links").select("channel,value").order("position"),
    ]);

  const failure = [
    journeyRes,
    principlesRes,
    projectsRes,
    categoriesRes,
    technologiesRes,
    explorationsRes,
    contactRes,
  ].find((result) => result.error);

  if (failure?.error) {
    console.warn(`[content] Supabase read failed: ${failure.error.message}`);
    return null;
  }

  const projectRows = (projectsRes.data ?? []) as ProjectRow[];
  const technologyRows = (technologiesRes.data ?? []) as TechnologyRow[];

  if (projectRows.length === 0 || technologyRows.length === 0) {
    console.warn(
      "[content] Supabase content tables are empty; serving local content.",
    );
    return null;
  }

  const contactRows = (contactRes.data ?? []) as ContactRow[];
  const contactValue = (channel: keyof Contact): string | null => {
    const value = contactRows.find((row) => row.channel === channel)?.value;
    return value && value.trim() !== "" ? value.trim() : null;
  };

  return {
    journey: ((journeyRes.data ?? []) as JourneyRow[]).map((row) => ({
      title: row.title,
      tag: row.tag,
      summary: row.summary,
      detail: row.detail ?? [],
    })),
    principles: ((principlesRes.data ?? []) as PrincipleRow[]).map((row) => ({
      title: row.title,
      body: row.body,
    })),
    projects: projectRows.map((row) => ({
      id: row.id,
      index: row.index_label,
      title: row.title,
      discipline: row.discipline,
      summary: row.summary,
      stack: row.stack ?? [],
      status: row.status,
      image: row.image,
      links: toLinks(row.links),
      architecture: toArchitecture(row.architecture),
      sections: toSections(row.project_sections),
    })),
    techCategories: ((categoriesRes.data ?? []) as CategoryRow[]).map(
      (row) => ({ name: row.name, description: row.description }),
    ),
    technologies: technologyRows.map((row) => ({
      name: row.name,
      category: row.category,
      status: toTechStatus(row.status),
      note: row.note,
      ...(row.project ? { project: row.project } : {}),
    })),
    explorations: ((explorationsRes.data ?? []) as ExplorationRow[]).map(
      (row) => ({ label: row.label, note: row.note }),
    ),
    contact: {
      email: contactValue("email"),
      github: contactValue("github"),
      linkedin: contactValue("linkedin"),
      resume: contactValue("resume"),
    },
    source: "supabase",
  };
}

const loadContent = unstable_cache(
  async (): Promise<SiteContent> => {
    try {
      const remote = await readSupabase();
      if (remote) return remote;
    } catch (error) {
      console.warn("[content] Supabase read threw; serving local content.", error);
    }
    return localContent;
  },
  ["site-content"],
  { revalidate: 300, tags: ["site-content"] },
);

/** Published content for the public site, from Supabase when available. */
export async function getSiteContent(): Promise<SiteContent> {
  return loadContent();
}
