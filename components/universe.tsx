"use client";

import { useState } from "react";
import type { TechCategory, Technology } from "@/content/site";

function Detail({ tech }: { tech: Technology }) {
  return (
    <div>
      <p className="label text-muted">Selected</p>
      <h3 className="mt-2 font-display text-[clamp(2rem,3vw,2.75rem)] leading-none">
        {tech.name}
      </h3>
      <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="label pt-1 text-muted">Category</dt>
          <dd className="text-right">{tech.category}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="label pt-1 text-muted">Status</dt>
          <dd className="text-right text-accent">{tech.status}</dd>
        </div>
        {tech.project ? (
          <div className="flex justify-between gap-4">
            <dt className="label pt-1 text-muted">Evidence</dt>
            <dd className="text-right">{tech.project}</dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-5 text-sm leading-relaxed text-muted">{tech.note}</p>
      <p className="mt-5 border-t border-dashed border-line pt-3 text-xs leading-relaxed text-muted">
        Status describes current depth, not a proficiency score. Entries are
        edited directly from the content source.
      </p>
    </div>
  );
}

export function Universe({
  categories,
  technologies,
}: {
  categories: TechCategory[];
  technologies: Technology[];
}) {
  const [active, setActive] = useState(technologies[0]?.name ?? "");
  const selected =
    technologies.find((tech) => tech.name === active) ?? technologies[0];

  if (!selected) return null;

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
      <div className="space-y-9">
        {categories.map((category) => {
          const items = technologies.filter(
            (tech) => tech.category === category.name,
          );
          const selectedHere = items.find((tech) => tech.name === active);

          return (
            <section key={category.name} className="border-t border-line pt-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl leading-none">
                  {category.name}
                </h3>
                <span className="label text-muted">
                  {String(items.length).padStart(2, "0")}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">{category.description}</p>

              <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
                {items.map((tech) => {
                  const isActive = tech.name === active;
                  return (
                    <li key={tech.name}>
                      <button
                        type="button"
                        onClick={() => setActive(tech.name)}
                        aria-pressed={isActive}
                        className={`border-b pb-0.5 text-left text-lg leading-tight transition-colors ${
                          isActive
                            ? "border-accent text-accent"
                            : "border-transparent text-ink-soft hover:border-line hover:text-ink"
                        }`}
                      >
                        {tech.name}
                      </button>
                    </li>
                  );
                })}
              </ul>

              {selectedHere ? (
                <div className="mt-6 border border-line p-5 lg:hidden">
                  <Detail tech={selectedHere} />
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      <aside className="hidden lg:block" aria-label="Technology detail">
        <div className="sticky top-24 border-t-2 border-ink pt-5">
          <Detail tech={selected} />
        </div>
      </aside>
    </div>
  );
}
