"use client";

import { useEffect, useState } from "react";
import { chapters } from "@/content/site";

export function ChapterRail() {
  const [active, setActive] = useState(chapters[0].id);

  useEffect(() => {
    const sections = chapters
      .map((chapter) => document.getElementById(chapter.id))
      .filter((node): node is HTMLElement => node !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: [0, 0.2, 0.5, 0.8] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key !== "j" && event.key !== "k") return;

      const current = chapters.findIndex((chapter) => chapter.id === active);
      const next =
        event.key === "j"
          ? Math.min(current + 1, chapters.length - 1)
          : Math.max(current - 1, 0);
      if (next === current) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      document
        .getElementById(chapters[next].id)
        ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <aside
      aria-label="Chapter navigation"
      className="fixed bottom-0 left-0 top-16 z-30 hidden w-[92px] flex-col justify-between border-r border-line py-8 lg:flex"
    >
      <p className="label mx-auto text-muted" aria-hidden="true">
        Index
      </p>

      <nav aria-label="Chapters">
        <ul className="flex flex-col items-start gap-5 pl-6">
          {chapters.map((chapter) => {
            const isActive = active === chapter.id;
            return (
              <li
                key={chapter.id}
                className="group relative flex items-center"
              >
                <a
                  href={`#${chapter.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className="flex items-center gap-2"
                >
                  <span
                    aria-hidden="true"
                    className={`h-px transition-all duration-300 ${
                      isActive
                        ? "w-6 bg-accent"
                        : "w-2.5 bg-line group-hover:w-6 group-hover:bg-ink"
                    }`}
                  />
                  <span
                    className={`label transition-colors ${
                      isActive ? "text-accent" : "text-muted group-hover:text-ink"
                    }`}
                  >
                    {chapter.number}
                  </span>
                  <span className="sr-only">{chapter.title}</span>
                </a>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[calc(100%+0.75rem)] z-10 whitespace-nowrap bg-ink px-2 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-paper opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                >
                  {chapter.title}
                </span>
              </li>
            );
          })}
        </ul>
      </nav>

      <p className="label mx-auto text-muted" aria-hidden="true">
        J / K
      </p>
    </aside>
  );
}
