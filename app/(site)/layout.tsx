import { ChapterRail } from "@/components/chapter-rail";
import { ScrollProgress } from "@/components/scroll-progress";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteContent } from "@/lib/content";
import { getSiteSettings } from "@/lib/settings";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [content, settings] = await Promise.all([getSiteContent(), getSiteSettings()]);
  const { identity, appearance, copy } = settings;

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: identity.name,
    jobTitle: "Backend & Cloud Engineer",
    description: identity.description,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: identity.institution,
    },
    knowsAbout: [
      "Backend engineering",
      "Cloud engineering",
      "Distributed systems",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Embedded systems",
    ],
  };

  return (
    <>
      <a href="#introduction" className="skip-link">
        Skip to content
      </a>
      <ScrollProgress />
      <SiteHeader contact={content.contact} name={identity.name} />
      <ChapterRail />
      <main className="lg:pl-[92px]">{children}</main>
      <div className="lg:pl-[92px]">
        <SiteFooter
          name={identity.name}
          note={copy.footerNote}
          mark={appearance.logoMark}
          logoImage={appearance.logoImage}
        />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // Escape `<` so a name or description that contains `</script>`
          // cannot close this tag and inject markup.
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
