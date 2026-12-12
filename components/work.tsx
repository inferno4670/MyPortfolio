"use client";

import { useState } from "react";
import type { Project } from "@/content/site";
import { AuctionDiagram, MorphixDiagram } from "./diagrams";

function PendingNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 border-l border-dashed border-night-line pl-3 text-xs leading-relaxed text-night-muted">
      {children}
    </p>
  );
}

function CaseStudy({ project }: { project: Project }) {
  const [open, setOpen] = useState(0);

  return (
    <article className="border-t border-night-line pt-10">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <header className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <p className="label text-night-muted">
              Case study {project.index}
            </p>
            <h3 className="mt-2 font-display text-[clamp(2.6rem,4.5vw,4rem)] leading-[0.95] text-paper">
              {project.title}
            </h3>
            <p className="label mt-3 text-accent">{project.discipline}</p>
            <p className="mt-5 text-sm leading-relaxed text-night-muted">
              {project.summary}
            </p>

            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                className="mt-6 w-full border border-night-line object-cover"
              />
            ) : null}

            <dl className="mt-7 space-y-4 border-t border-night-line pt-4 text-sm">
              <div>
                <dt className="label mb-1.5 text-night-muted">Stack</dt>
                <dd className="text-paper">{project.stack.join(" · ")}</dd>
              </div>
              <div>
                <dt className="label mb-1.5 text-night-muted">Status</dt>
                <dd className={project.status ? "text-paper" : "text-night-muted"}>
                  {project.status ?? "Pending confirmation"}
                </dd>
              </div>
              <div>
                <dt className="label mb-1.5 text-night-muted">Links</dt>
                <dd className="space-y-1">
                  {project.links.length > 0 ? (
                    project.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        rel="noreferrer noopener"
                        target="_blank"
                        className="block border-b border-night-line pb-1 text-paper transition-colors hover:text-accent"
                      >
                        {link.label} ↗
                      </a>
                    ))
                  ) : (
                    <span className="text-night-muted">
                      Repository / demo — pending confirmation
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </header>

        <div className="lg:col-span-8">
          {project.architecture === "morphix" ? (
            <MorphixDiagram />
          ) : (
            <AuctionDiagram />
          )}

          <div className="mt-9 border-t border-night-line">
            {project.sections.map((section, index) => {
              const isOpen = open === index;
              return (
                <div key={section.title} className="border-b border-night-line">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${project.id}-section-${index}`}
                    onClick={() => setOpen(isOpen ? -1 : index)}
                    className="group flex w-full items-baseline justify-between gap-6 py-4 text-left"
                  >
                    <span className="text-lg text-paper transition-colors group-hover:text-accent">
                      {section.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`font-mono text-sm text-night-muted transition-transform duration-300 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      +
                    </span>
                  </button>
                  <div
                    id={`${project.id}-section-${index}`}
                    className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="max-w-2xl pb-6 pr-4">
                        {section.body.map((paragraph) => (
                          <p
                            key={paragraph}
                            className="mb-3 text-sm leading-relaxed text-night-muted last:mb-0"
                          >
                            {paragraph}
                          </p>
                        ))}
                        {section.note ? (
                          <PendingNote>{section.note}</PendingNote>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}

export function Work({ projects }: { projects: Project[] }) {
  return (
    <div className="space-y-14 md:space-y-20">
      {projects.map((project) => (
        <CaseStudy key={project.id} project={project} />
      ))}
    </div>
  );
}
