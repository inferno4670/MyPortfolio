"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { chapters, siteConfig, type Contact } from "@/content/site";

export function IndexOverlay({
  open,
  onClose,
  contact,
}: {
  open: boolean;
  onClose: () => void;
  contact: Contact;
}) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio index"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-paper"
        >
          <div className="mx-auto flex min-h-full w-full max-w-[1600px] flex-col px-6 py-6 md:px-10 lg:px-14">
            <div className="flex items-start justify-between border-b border-line pb-5">
              <div>
                <p className="label text-muted">Index</p>
                <p className="mt-1 text-sm text-ink-soft">
                  Seven chapters. Any of them, directly.
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="label flex items-center gap-2 border border-line px-3 py-2 transition-colors hover:border-ink"
              >
                Close
                <span aria-hidden="true">×</span>
              </button>
            </div>

            <div className="grid flex-1 gap-12 py-10 lg:grid-cols-[1.6fr_1fr] lg:gap-20 lg:py-14">
              <nav aria-label="Chapters">
                <ol>
                  {chapters.map((chapter) => (
                    <li key={chapter.id} className="border-b border-line">
                      <a
                        href={`#${chapter.id}`}
                        onClick={onClose}
                        className="group flex items-baseline gap-5 py-4 md:gap-8 md:py-5"
                      >
                        <span className="label w-8 shrink-0 text-muted">
                          {chapter.number}
                        </span>
                        <span className="font-display text-[clamp(1.9rem,4vw,3.25rem)] leading-none tracking-[-0.01em] transition-colors group-hover:text-accent">
                          {chapter.title}
                        </span>
                        <span className="label ml-auto hidden text-muted sm:block">
                          {chapter.kicker}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              <div className="flex flex-col justify-between gap-10">
                <div>
                  <p className="label text-muted">Direct</p>
                  <ul className="mt-4 space-y-3">
                    {[
                      { label: "Email", href: contact.email },
                      { label: "GitHub", href: contact.github },
                      { label: "LinkedIn", href: contact.linkedin },
                      { label: "Résumé", href: contact.resume },
                    ].map((item) =>
                      item.href ? (
                        <li key={item.label}>
                          <a
                            href={item.href}
                            onClick={onClose}
                            className="group flex items-center justify-between border-b border-line py-2 text-sm transition-colors hover:text-accent"
                          >
                            {item.label}
                            <span aria-hidden="true">↗</span>
                          </a>
                        </li>
                      ) : (
                        <li
                          key={item.label}
                          className="flex items-center justify-between border-b border-dashed border-line py-2 text-sm text-muted"
                        >
                          {item.label}
                          <span className="label text-[0.625rem]">
                            To confirm
                          </span>
                        </li>
                      ),
                    )}
                  </ul>
                </div>

                <div className="text-sm leading-relaxed text-muted">
                  <p className="label mb-3 text-muted">Reading</p>
                  <p>
                    Scroll naturally, or jump by chapter. On a keyboard,{" "}
                    <kbd className="font-mono text-ink">J</kbd> and{" "}
                    <kbd className="font-mono text-ink">K</kbd> move between
                    chapters; <kbd className="font-mono text-ink">Esc</kbd>{" "}
                    closes this index.
                  </p>
                  <p className="mt-6 text-xs">
                    {siteConfig.institution}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
