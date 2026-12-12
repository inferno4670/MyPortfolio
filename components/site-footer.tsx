import { LogoTrigger } from "./logo-trigger";

export function SiteFooter({
  name,
  note,
  mark,
  logoImage,
}: {
  name: string;
  note: string;
  mark: string;
  logoImage: string | null;
}) {
  return (
    <footer className="border-t border-line">
      <div className="shell flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
        <p className="label text-muted">© 2026 {name}</p>
        <p className="label hidden text-muted md:block">{note}</p>
        <div className="flex items-center gap-5">
          <a href="#introduction" className="label text-muted hover:text-ink">
            Back to top ↑
          </a>
          <LogoTrigger name={name} mark={mark} image={logoImage} />
        </div>
      </div>
    </footer>
  );
}
