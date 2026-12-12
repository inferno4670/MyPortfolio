"use client";

import { useRef, useState } from "react";

/**
 * The hidden entrance to the administration area. It reveals a link only —
 * it is not an access control. /admin must authenticate independently.
 */
export function LogoTrigger({
  name,
  mark,
  image,
}: {
  name: string;
  mark: string;
  image: string | null;
}) {
  const [revealed, setRevealed] = useState(false);
  const clicks = useRef<number[]>([]);

  function handleClick() {
    const now = Date.now();
    const recent = clicks.current.filter((time) => now - time < 2400);
    clicks.current = [...recent, now];
    if (clicks.current.length >= 5) setRevealed(true);
  }

  return (
    <div className="flex items-center gap-4">
      {revealed ? (
        <a
          href="/admin"
          className="label border-b border-dashed border-accent pb-1 text-accent"
        >
          Administrator
        </a>
      ) : null}
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${name} — monogram`}
        className="font-display text-xl leading-none text-muted transition-colors hover:text-ink"
      >
        {image ? (
          <img src={image} alt="" className="h-6 w-auto object-contain" />
        ) : (
          <>
            {mark}
            <span className="text-accent">.</span>
          </>
        )}
      </button>
    </div>
  );
}
