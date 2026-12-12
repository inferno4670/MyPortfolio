import type { Contact } from "@/content/site";

type ContactLink = {
  label: string;
  value: string | null;
  hint: string;
};

function Row({ label, value, hint }: ContactLink) {
  return (
    <li className="border-b border-line py-5">
      <div className="flex items-baseline justify-between gap-6">
        <span className="label pt-1 text-muted">{label}</span>
        {value ? (
          <a
            href={value}
            target="_blank"
            rel="noreferrer noopener"
            className="group flex items-baseline gap-2 text-lg transition-colors hover:text-accent"
          >
            {hint}
            <span
              aria-hidden="true"
              className="text-sm transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            >
              ↗
            </span>
          </a>
        ) : (
          <span className="text-right text-sm text-muted">
            To be added
            <span className="mt-1 block font-mono text-[0.625rem] uppercase tracking-[0.16em]">
              owner confirmation pending
            </span>
          </span>
        )}
      </div>
    </li>
  );
}

export function Connect({ contact }: { contact: Contact }) {
  const links: ContactLink[] = [
    { label: "GitHub", value: contact.github, hint: "github.com/…" },
    { label: "LinkedIn", value: contact.linkedin, hint: "linkedin.com/in/…" },
    { label: "Résumé", value: contact.resume, hint: "PDF" },
  ];

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-7">
        <p className="font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.15] tracking-[-0.01em]">
          For a role, a system worth building, or a conversation about
          architecture — the door is open.
        </p>

        <div className="mt-10">
          <p className="label text-muted">Email</p>
          {contact.email ? (
            <a
              href={`mailto:${contact.email}`}
              className="mt-2 inline-block border-b border-ink pb-1 font-display text-[clamp(1.4rem,3vw,2.1rem)] leading-tight transition-colors hover:border-accent hover:text-accent"
            >
              {contact.email}
            </a>
          ) : (
            <p className="mt-2 max-w-md text-lg leading-relaxed text-muted">
              Address to be added.
              <span className="mt-2 block font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted">
                owner confirmation pending
              </span>
            </p>
          )}
        </div>

        <p className="mt-10 max-w-md text-sm leading-relaxed text-muted">
          I answer messages about backend engineering, cloud fundamentals and
          anything at the boundary between hardware and software.
        </p>
      </div>

      <div className="lg:col-span-5">
        <p className="label border-b border-line pb-3 text-muted">Elsewhere</p>
        <ul>
          {links.map((link) => (
            <Row key={link.label} {...link} />
          ))}
        </ul>
        <p className="mt-6 text-xs leading-relaxed text-muted">
          Links marked pending are placeholders from the content source. They
          will be published once the owner confirms the exact addresses.
        </p>
      </div>
    </div>
  );
}
