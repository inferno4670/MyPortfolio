export function MorphixDiagram() {
  const nodes = [
    { label: "Sensing", note: "physical input" },
    { label: "Embedded control", note: "acquisition loop" },
    { label: "Software layer", note: "state & rules" },
    { label: "Interface", note: "observe / control" },
  ];

  return (
    <figure>
      <div className="grid gap-px border border-night-line bg-night-line sm:grid-cols-4">
        {nodes.map((node, index) => (
          <div key={node.label} className="bg-night p-4">
            <p className="label text-night-muted">
              {String(index + 1).padStart(2, "0")}
            </p>
            <p className="mt-2 font-display text-lg leading-tight text-paper">
              {node.label}
            </p>
            <p className="mt-1 text-xs text-night-muted">{node.note}</p>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border border-t-0 border-dashed border-night-line px-4 py-2">
        <span className="label text-night-muted">State feedback</span>
        <span aria-hidden="true" className="text-night-muted">
          ←
        </span>
      </div>
      <figcaption className="label mt-3 text-night-muted">
        System sketch — component detail pending confirmation
      </figcaption>
    </figure>
  );
}

export function AuctionDiagram() {
  return (
    <figure>
      <div className="border border-night-line">
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <div>
            <p className="label text-night-muted">Client</p>
            <p className="mt-1 text-sm text-paper">Public interface</p>
          </div>
          <div>
            <p className="label text-night-muted">Client</p>
            <p className="mt-1 text-sm text-paper">Administrative interface</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 border-y border-dashed border-accent/70 bg-accent/5 px-4 py-2">
          <span className="label text-accent">Authentication boundary</span>
          <span className="label text-night-muted">server-enforced</span>
        </div>
        <div className="p-4">
          <p className="label text-night-muted">API · FastAPI</p>
          <p className="mt-1 text-sm leading-relaxed text-paper">
            Validation · business rules · authorization
          </p>
        </div>
        <div className="border-t border-night-line p-4">
          <p className="label text-night-muted">PostgreSQL</p>
          <p className="mt-1 text-sm leading-relaxed text-paper">
            Accounts · roles · lots · bids · teams
          </p>
        </div>
      </div>
      <figcaption className="label mt-3 text-night-muted">
        System sketch — endpoint and schema detail pending confirmation
      </figcaption>
    </figure>
  );
}
