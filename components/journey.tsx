"use client";

import { useState } from "react";
import type { JourneyEntry } from "@/content/site";

export function Journey({ entries }: { entries: JourneyEntry[] }) {
  const [open, setOpen] = useState(0);

  return (
    <ol className="border-t border-line">
      {entries.map((entry, index) => {
        const isOpen = open === index;
        return (
          <li key={entry.title} className="border-b border-line">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`journey-panel-${index}`}
              onClick={() => setOpen(isOpen ? -1 : index)}
              className="group grid w-full grid-cols-[2rem_1fr_auto] items-baseline gap-4 py-5 text-left md:grid-cols-[3rem_1fr_auto] md:gap-6 md:py-6"
            >
              <span className="label text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="label mb-1.5 block text-muted">
                  {entry.tag}
                </span>
                <span className="block font-display text-[clamp(1.5rem,3.2vw,2.35rem)] leading-tight tracking-[-0.01em] transition-colors group-hover:text-accent">
                  {entry.title}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`font-mono text-lg leading-none text-muted transition-transform duration-300 ${
                  isOpen ? "rotate-45" : ""
                }`}
              >
                +
              </span>
            </button>

            <div
              id={`journey-panel-${index}`}
              className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="pb-7 pl-[3rem] pr-2 md:pl-[4.5rem] md:pr-16">
                  <p className="text-base leading-relaxed text-ink-soft">
                    {entry.summary}
                  </p>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
                    {entry.detail.map((paragraph) => (
                      <p key={paragraph} className="max-w-2xl">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
