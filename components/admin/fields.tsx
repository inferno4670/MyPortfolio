import type { FieldDef } from "@/lib/admin-schema";

const inputClass =
  "mt-1.5 w-full border border-line bg-paper px-2.5 py-2 font-mono text-xs leading-relaxed text-ink outline-none transition-colors focus:border-ink";

export const asText = (value: unknown): string =>
  typeof value === "string" ? value : typeof value === "number" ? String(value) : "";

const asLines = (value: unknown): string =>
  Array.isArray(value) ? value.map((item) => String(item)).join("\n") : "";

const asLinks = (value: unknown): string =>
  Array.isArray(value)
    ? value
        .flatMap((entry) => {
          if (typeof entry !== "object" || entry === null) return [];
          const { label, href } = entry as { label?: unknown; href?: unknown };
          if (typeof label !== "string" || typeof href !== "string") return [];
          return [`${label} | ${href}`];
        })
        .join("\n")
    : "";

export function Field({
  field,
  value,
  options,
}: {
  field: FieldDef;
  value?: unknown;
  options?: readonly string[];
}) {
  const id = `field-${field.name}`;
  const choices = options ?? field.options ?? [];

  if (field.type === "boolean") {
    return (
      <label
        htmlFor={id}
        className="flex items-center gap-2.5 border border-line px-2.5 py-2 md:col-span-2"
      >
        <input
          id={id}
          name={field.name}
          type="checkbox"
          defaultChecked={value !== false}
          className="h-3.5 w-3.5 accent-[var(--color-accent)]"
        />
        <span className="label text-ink">{field.label}</span>
      </label>
    );
  }

  const wrapper = field.wide ? "md:col-span-2" : undefined;
  const imageUrl = field.type === "image" ? asText(value) : "";

  return (
    <div className={wrapper}>
      <label htmlFor={id} className="label text-muted">
        {field.label}
      </label>

      {field.type === "image" ? (
        <div>
          <input
            id={id}
            name={field.name}
            type="text"
            defaultValue={imageUrl}
            placeholder="Paste an image link, or upload below"
            className={inputClass}
          />
          {imageUrl ? (
            <div className="mt-2 flex items-start gap-3 border border-line p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt=""
                className="h-16 w-16 shrink-0 border border-line bg-paper object-contain"
              />
              <p className="min-w-0 text-[0.6875rem] leading-snug text-muted">
                Current image. Clear the field above and save, or use Remove image
                below, to remove it.
              </p>
            </div>
          ) : null}
        </div>
      ) : field.type === "textarea" ? (
        <textarea
          id={id}
          name={field.name}
          rows={4}
          defaultValue={asText(value)}
          className={inputClass}
        />
      ) : field.type === "lines" ? (
        <textarea
          id={id}
          name={field.name}
          rows={5}
          defaultValue={asLines(value)}
          className={inputClass}
        />
      ) : field.type === "links" ? (
        <textarea
          id={id}
          name={field.name}
          rows={3}
          defaultValue={asLinks(value)}
          placeholder="Repository | https://github.com/…"
          className={inputClass}
        />
      ) : field.type === "select" ? (
        <select
          id={id}
          name={field.name}
          defaultValue={asText(value)}
          className={inputClass}
        >
          {choices.length === 0 ? <option value="">— none —</option> : null}
          {asText(value) && !choices.includes(asText(value)) ? (
            <option value={asText(value)}>{asText(value)} (current)</option>
          ) : null}
          {choices.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
        </select>
      ) : field.type === "color" ? (
        <div className="flex items-center gap-2">
          <input
            id={id}
            name={field.name}
            defaultValue={asText(value)}
            className={inputClass}
          />
          <span
            aria-hidden="true"
            className="mt-1.5 h-9 w-9 shrink-0 border border-line"
            style={{ backgroundColor: asText(value) || "transparent" }}
          />
        </div>
      ) : field.type === "number" ? (
        <input
          id={id}
          name={field.name}
          type="number"
          defaultValue={asText(value) || "0"}
          className={inputClass}
        />
      ) : (
        <input
          id={id}
          name={field.name}
          type="text"
          defaultValue={asText(value)}
          className={inputClass}
        />
      )}

      {field.hint ? (
        <p className="mt-1 text-[0.6875rem] leading-snug text-muted">{field.hint}</p>
      ) : null}
    </div>
  );
}
