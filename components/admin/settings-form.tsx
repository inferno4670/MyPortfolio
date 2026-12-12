import { saveSettings } from "@/app/admin/actions";
import { SETTINGS_GROUPS } from "@/lib/admin-schema";
import type { SettingsGroup } from "@/lib/settings";
import { Field } from "./fields";

export function SettingsForm({
  group,
  values,
}: {
  group: SettingsGroup;
  values: Record<string, unknown>;
}) {
  const definition = SETTINGS_GROUPS[group];

  return (
    <form
      action={saveSettings.bind(null, group)}
      className="border-t border-line pt-6"
    >
      <input type="hidden" name="__tab" value={definition.tab} />

      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-2xl leading-tight">{definition.label}</h2>
        <p className="label text-muted">Settings</p>
      </div>
      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
        {definition.description}
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {definition.fields.map((field) => (
          <Field key={field.name} field={field} value={values[field.name]} />
        ))}
      </div>

      <button
        type="submit"
        className="label mt-6 border border-ink bg-ink px-4 py-2.5 text-paper transition-colors hover:border-accent hover:bg-accent"
      >
        Save changes
      </button>
    </form>
  );
}
