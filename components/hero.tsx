import type { HeroCopy, Identity } from "@/lib/settings";
import { Reveal } from "./reveal";
import { SignalPath } from "./signal-path";

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="label text-muted">{label}</p>
      <p className="mt-1.5 text-sm leading-snug text-ink-soft">{value}</p>
    </div>
  );
}

export function Hero({
  hero,
  identity,
  resume,
}: {
  hero: HeroCopy;
  identity: Identity;
  resume: string | null;
}) {
  return (
    <section id="introduction" aria-labelledby="hero-title" className="relative">
      <div className="shell flex min-h-[100svh] flex-col justify-between pb-8 pt-24 md:pt-28">
        <div>
          <div className="flex items-baseline justify-between gap-6 border-b border-line pb-4">
            <p className="label text-muted">{hero.eyebrow}</p>
            <p className="label hidden text-muted sm:block">{hero.kicker}</p>
          </div>

          <div className="grid gap-8 pt-8 md:pt-10 lg:grid-cols-12 lg:gap-8 lg:pt-14">
            <Reveal className="lg:col-span-8">
              <h1
                id="hero-title"
                className="font-display text-[clamp(3.1rem,9.6vw,8.5rem)] leading-[0.87] tracking-[-0.02em]"
              >
                {hero.line1}
                <br />
                {hero.line2}{" "}
                <span className="italic text-accent">{hero.accentWord}</span>
              </h1>
            </Reveal>

            <Reveal
              delay={0.12}
              className="flex flex-col justify-end gap-6 lg:col-span-4 lg:pb-3"
            >
              {hero.heroImage ? (
                <img
                  src={hero.heroImage}
                  alt=""
                  className="w-full border border-line object-cover"
                />
              ) : null}
              <p className="max-w-md text-lg leading-relaxed text-ink-soft">
                {hero.intro}
              </p>
              <dl className="grid gap-2.5 border-t border-line pt-4">
                <div className="flex gap-4">
                  <dt className="label w-20 shrink-0 pt-1 text-muted">Degree</dt>
                  <dd className="text-sm leading-snug">{identity.degree}</dd>
                </div>
                <div className="flex gap-4">
                  <dt className="label w-20 shrink-0 pt-1 text-muted">Campus</dt>
                  <dd className="text-sm leading-snug">{identity.institution}</dd>
                </div>
              </dl>
            </Reveal>
          </div>
        </div>

        <div className="pt-12 md:pt-16">
          <Reveal>
            <SignalPath />
          </Reveal>

          <div className="mt-8 grid gap-6 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <Meta label="Focus" value={hero.focus} />
            <Meta label="Currently building" value={hero.building} />
            <Meta label="Working with" value={hero.workingWith} />
            <div className="flex flex-wrap items-end justify-between gap-3 sm:justify-end">
              {resume ? (
                <a
                  href={resume}
                  className="label border-b border-ink pb-1 transition-colors hover:border-accent hover:text-accent"
                >
                  Résumé ↗
                </a>
              ) : (
                <span className="label border-b border-dashed border-muted pb-1 text-muted">
                  Résumé — to confirm
                </span>
              )}
              <a
                href="#journey"
                className="label group flex items-center gap-2 text-ink"
              >
                Begin
                <span
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-y-0.5"
                >
                  ↓
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
