import type { Exploration } from "@/content/site";
import { Reveal } from "./reveal";

export function Beyond({ items }: { items: Exploration[] }) {
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <Reveal className="lg:col-span-5">
        <p className="font-display text-[clamp(1.7rem,3vw,2.5rem)] leading-[1.2] tracking-[-0.01em]">
          Most of what interests me sits at a boundary: software meeting
          hardware, a service meeting its network, a design meeting its failure
          modes.
        </p>
        <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
          That is why the two priority projects look so different. One begins
          with a sensor; the other begins with a permission model. Both are
          exercises in the same discipline — deciding where responsibility
          lives.
        </p>
        <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
          This site is part of that practice: an attempt to build something
          deliberate, restrained and maintainable, and then keep it honest as
          the work develops.
        </p>
      </Reveal>

      <div className="lg:col-span-6 lg:col-start-7">
        <p className="label border-b border-line pb-3 text-muted">
          Currently exploring
        </p>
        <ul>
          {items.map((item, index) => (
            <Reveal
              key={item.label}
              delay={index * 0.05}
              className="border-b border-line py-5"
            >
              <div className="flex items-baseline gap-4">
                <span className="label text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-display text-2xl leading-tight">
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {item.note}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>

        <p className="mt-8 text-sm leading-relaxed text-ink-soft">
          The longer-term goal is distributed systems: the same questions of
          state, consistency and failure, asked at a scale where they cannot be
          avoided.
        </p>
      </div>
    </div>
  );
}
