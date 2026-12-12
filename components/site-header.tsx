"use client";

import { useState } from "react";
import { chapters, type Contact } from "@/content/site";
import { IndexOverlay } from "./index-overlay";

export function SiteHeader({ contact, name }: { contact: Contact; name: string }) {
  const [indexOpen, setIndexOpen] = useState(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-line bg-paper lg:pl-[92px]">
        <div className="flex h-full items-center justify-between gap-4 pl-6 pr-6 md:pl-10 md:pr-10 lg:pl-14">
          <a
            href="#introduction"
            className="group flex min-w-0 items-baseline gap-3"
            aria-label={`${name} — back to the introduction`}
          >
            <span className="label text-ink">{name}</span>
            <span
              aria-hidden="true"
              className="hidden h-3 w-px bg-line sm:block"
            />
            <span className="label hidden text-muted transition-colors group-hover:text-accent sm:block">
              Engineering portfolio
            </span>
          </a>

          <div className="flex items-center gap-6">
            <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
              {chapters.slice(1, 6).map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  className="label text-muted transition-colors hover:text-ink"
                >
                  {c.title}
                </a>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setIndexOpen(true)}
              aria-haspopup="dialog"
              className="label group flex items-center gap-2 border border-line px-3 py-2 text-ink transition-colors hover:border-ink"
            >
              Index
              <span
                aria-hidden="true"
                className="text-muted transition-colors group-hover:text-accent"
              >
                +
              </span>
            </button>
          </div>
        </div>
      </header>
      <IndexOverlay
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        contact={contact}
      />
    </>
  );
}

