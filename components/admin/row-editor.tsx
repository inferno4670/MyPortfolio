import { clearProjectImage, deleteRow, moveRow, saveRow } from "@/app/admin/actions";
import type { TableSpec } from "@/lib/admin-schema";
import type { EditableRow } from "@/lib/admin-data";
import { asText, Field } from "./fields";

function RowForm({
  spec,
  row,
  tab,
  options,
}: {
  spec: TableSpec;
  row: EditableRow;
  tab: string;
  options?: Record<string, readonly string[]>;
}) {
  return (
    <form action={saveRow.bind(null, spec.table)} className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="__tab" value={tab} />
      {spec.fields.map((field) => (
        <Field
          key={field.name}
          field={field}
          value={row[field.name]}
          options={options?.[field.name]}
        />
      ))}
      <div className="md:col-span-2">
        <button
          type="submit"
          className="label border border-ink bg-ink px-3.5 py-2 text-paper transition-colors hover:border-accent hover:bg-accent"
        >
          Save row
        </button>
      </div>
    </form>
  );
}

export function TableEditor({
  spec,
  rows,
  tab,
  options,
}: {
  spec: TableSpec;
  rows: EditableRow[];
  tab: string;
  options?: Record<string, readonly string[]>;
}) {
  return (
    <section className="border-t border-line pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-2xl leading-tight">{spec.label}</h2>
        <p className="label text-muted">{rows.length} rows</p>
      </div>
      {spec.description ? (
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
          {spec.description}
        </p>
      ) : null}

      <details className="mt-5 border border-dashed border-line">
        <summary className="label cursor-pointer px-4 py-3 text-ink">
          + Add a new row
        </summary>
        <div className="border-t border-dashed border-line px-4 py-5">
          <RowForm spec={spec} row={{}} tab={tab} options={options} />
        </div>
      </details>

      <div className="mt-4 divide-y divide-line border-y border-line">
        {rows.length === 0 ? (
          <p className="py-5 text-sm text-muted">No rows yet.</p>
        ) : null}

        {rows.map((row) => {
          const key = String(row[spec.pk] ?? "");
          const title = asText(row[spec.titleField]) || key;
          const isHidden = "published" in row && row.published === false;

          return (
            <details key={key} className="group py-1">
              <summary className="flex cursor-pointer items-baseline justify-between gap-4 py-3">
                <span className="flex min-w-0 items-baseline gap-3">
                  <span className="label shrink-0 text-muted">
                    {asText(row.position ?? "")}
                  </span>
                  <span className="truncate text-sm text-ink">{title}</span>
                </span>
                <span className="flex shrink-0 items-baseline gap-3">
                  {isHidden ? <span className="label text-accent">hidden</span> : null}
                  <span className="label text-muted">{key}</span>
                </span>
              </summary>

              <div className="pb-6 pt-2">
                <RowForm spec={spec} row={row} tab={tab} options={options} />

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {spec.hasPosition ? (
                    <>
                      <form action={moveRow.bind(null, spec.table, key, "up")}>
                        <input type="hidden" name="__tab" value={tab} />
                        <button
                          type="submit"
                          className="label border border-line px-2.5 py-1.5 text-muted transition-colors hover:border-ink hover:text-ink"
                        >
                          ↑ Up
                        </button>
                      </form>
                      <form action={moveRow.bind(null, spec.table, key, "down")}>
                        <input type="hidden" name="__tab" value={tab} />
                        <button
                          type="submit"
                          className="label border border-line px-2.5 py-1.5 text-muted transition-colors hover:border-ink hover:text-ink"
                        >
                          ↓ Down
                        </button>
                      </form>
                    </>
                  ) : null}
                  {spec.table === "projects" && asText(row.image) ? (
                    <form action={clearProjectImage.bind(null, key)}>
                      <input type="hidden" name="__tab" value={tab} />
                      <button
                        type="submit"
                        className="label border border-line px-2.5 py-1.5 text-accent transition-colors hover:border-accent"
                      >
                        Remove image
                      </button>
                    </form>
                  ) : null}
                  <form action={deleteRow.bind(null, spec.table, key)}>
                    <input type="hidden" name="__tab" value={tab} />
                    <button
                      type="submit"
                      className="label border border-line px-2.5 py-1.5 text-accent transition-colors hover:border-accent"
                    >
                      Delete row
                    </button>
                  </form>
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
