import { uploadImage } from "@/app/admin/actions";

const buttonClass =
  "label border border-line px-3 py-2 text-ink transition-colors hover:border-ink";

export function UploadForm({
  target,
  label,
  tab,
  hint,
}: {
  target: string;
  label: string;
  tab: string;
  hint?: string;
}) {
  return (
    <form action={uploadImage} className="border border-line p-4">
      <input type="hidden" name="target" value={target} />
      <input type="hidden" name="__tab" value={tab} />
      <p className="label text-muted">{label}</p>
      {hint ? <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p> : null}
      <input
        type="file"
        name="file"
        accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
        required
        className="mt-3 block w-full font-mono text-xs text-muted file:mr-3 file:border file:border-line file:bg-paper file:px-2.5 file:py-1.5 file:font-mono file:text-[0.625rem] file:uppercase file:tracking-[0.14em] file:text-ink"
      />
      <button type="submit" className={`${buttonClass} mt-3`}>
        Upload
      </button>
    </form>
  );
}
