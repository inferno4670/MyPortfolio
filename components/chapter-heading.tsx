import { chapter } from "@/content/site";

export function ChapterHeading({
  id,
  note,
  dark = false,
}: {
  id: string;
  note?: string;
  dark?: boolean;
}) {
  const current = chapter(id);

  return (
    <div
      className={`grid gap-5 border-b pb-8 md:grid-cols-12 md:items-end md:gap-6 ${
        dark ? "border-night-line" : "border-line"
      }`}
    >
      <p
        className={`label md:col-span-2 ${dark ? "text-night-muted" : "text-muted"}`}
      >
        {current.number} / {current.kicker}
      </p>
      <h2
        id={`${current.id}-title`}
        className={`font-display text-[clamp(2.4rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.015em] md:col-span-7 ${
          dark ? "text-paper" : "text-ink"
        }`}
      >
        {current.title}
      </h2>
      {note ? (
        <p
          className={`max-w-sm text-sm leading-relaxed md:col-span-3 md:justify-self-end ${
            dark ? "text-night-muted" : "text-muted"
          }`}
        >
          {note}
        </p>
      ) : null}
    </div>
  );
}
