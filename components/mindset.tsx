import type { Principle } from "@/content/site";
import { Reveal } from "./reveal";

export function Mindset({ principles }: { principles: Principle[] }) {
  return (
    <div>
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className="font-display text-[clamp(1.6rem,2.6vw,2.15rem)] leading-snug tracking-[-0.01em]">
            An engineering portfolio should do more than list an engineer. It
            should show how they think when the diagram is incomplete.
          </p>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-muted">
            Four principles that decide most of what I build — and what I
            refuse to ship.
          </p>
        </Reveal>

        <div className="grid sm:grid-cols-2 sm:gap-x-10 lg:col-span-7 lg:col-start-6">
          {principles.map((principle, index) => (
            <Reveal
              key={principle.title}
              delay={index * 0.05}
              className="border-t border-line py-6"
            >
              <p className="label text-accent">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 font-display text-2xl leading-snug">
                {principle.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {principle.body}
              </p>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal className="mt-14 border-y border-line py-10 md:mt-20 md:py-14">
        <p className="mx-auto max-w-4xl text-center font-display text-[clamp(1.8rem,4vw,3.25rem)] leading-[1.15] tracking-[-0.01em]">
          An API is a promise. The schema, the status code and the error message
          are all part of the promise.
        </p>
      </Reveal>
    </div>
  );
}
