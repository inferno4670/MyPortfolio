import { Beyond } from "@/components/beyond";
import { ChapterHeading } from "@/components/chapter-heading";
import { Connect } from "@/components/connect";
import { Hero } from "@/components/hero";
import { Journey } from "@/components/journey";
import { Mindset } from "@/components/mindset";
import { Reveal } from "@/components/reveal";
import { Universe } from "@/components/universe";
import { Work } from "@/components/work";
import { getSiteContent } from "@/lib/content";
import { getSiteSettings } from "@/lib/settings";

/** Content is cached for five minutes, matching the Supabase read cache. */
export const revalidate = 300;

export default async function HomePage() {
  const [content, settings] = await Promise.all([getSiteContent(), getSiteSettings()]);
  const { hero, identity, copy } = settings;

  return (
    <>
      <Hero hero={hero} identity={identity} resume={content.contact.resume} />

      <section
        id="journey"
        aria-labelledby="journey-title"
        className="shell border-t border-line py-20 md:py-28"
      >
        <ChapterHeading id="journey" note={copy.journeyNote} />
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-4">
            <p className="max-w-xs font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-snug tracking-[-0.01em]">
              {copy.journeyQuote}
            </p>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-muted">
              {copy.journeyAside}
            </p>
          </Reveal>
          <div className="lg:col-span-8">
            <Journey entries={content.journey} />
          </div>
        </div>
      </section>

      <section
        id="mindset"
        aria-labelledby="mindset-title"
        className="shell border-t border-line py-20 md:py-28"
      >
        <ChapterHeading id="mindset" note={copy.mindsetNote} />
        <div className="mt-10">
          <Mindset principles={content.principles} />
        </div>
      </section>

      <section
        id="work"
        aria-labelledby="work-title"
        className="bg-night py-20 text-paper md:py-28"
      >
        <div className="shell">
          <ChapterHeading id="work" dark note={copy.workNote} />
          <div className="mt-12">
            <Work projects={content.projects} />
          </div>
          <p className="mt-12 max-w-xl border-t border-night-line pt-4 text-xs leading-relaxed text-night-muted">
            {copy.workFootnote}
          </p>
        </div>
      </section>

      <section
        id="universe"
        aria-labelledby="universe-title"
        className="shell border-t border-line py-20 md:py-28"
      >
        <ChapterHeading id="universe" note={copy.universeNote} />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="label text-muted">
            {String(content.technologies.length).padStart(2, "0")} entries
          </span>
          <span aria-hidden="true" className="h-px flex-1 bg-line" />
          <span className="label text-muted">Select an entry</span>
        </div>
        <Universe
          categories={content.techCategories}
          technologies={content.technologies}
        />
      </section>

      <section
        id="beyond"
        aria-labelledby="beyond-title"
        className="shell border-t border-line py-20 md:py-28"
      >
        <ChapterHeading id="beyond" note={copy.beyondNote} />
        <div className="mt-10">
          <Beyond items={content.explorations} />
        </div>
      </section>

      <section
        id="connect"
        aria-labelledby="connect-title"
        className="shell border-t border-line py-20 md:py-28"
      >
        <ChapterHeading id="connect" note={copy.connectNote} />
        <div className="mt-10">
          <Connect contact={content.contact} />
        </div>
      </section>
    </>
  );
}
