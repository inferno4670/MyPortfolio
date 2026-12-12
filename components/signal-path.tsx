const steps = ["Sense", "Embedded", "Software", "Interface"];

export function SignalPath() {
  return (
    <div className="relative" aria-hidden="true">
      <div className="absolute inset-x-0 top-[4px] h-px bg-line" />
      <ol className="grid grid-cols-4 gap-3">
        {steps.map((step, index) => (
          <li key={step} className="relative">
            <span
              className={`absolute left-0 top-0 h-[9px] w-[9px] rounded-full ring-4 ring-paper ${
                index === 0 ? "bg-accent" : "bg-ink"
              }`}
            />
            <p className="label pt-0 pl-4 text-ink">
              {String(index + 1).padStart(2, "0")} {step}
            </p>
            <p className="mt-1 hidden pl-4 text-xs leading-snug text-muted sm:block">
              {["Physical input", "Control loop", "State & rules", "Observation"][index]}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
