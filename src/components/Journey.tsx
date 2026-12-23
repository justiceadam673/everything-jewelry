import type { CSSProperties } from "react";
import { tracks, type Track } from "@/lib/terms";

const day = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });

/** The steps of an order. Stones up to the current step are lit, and the line fills to meet them. */
export function Journey({ track, at, started, moves }: { track: Track; at: number; started: Date; moves: { track: Track; to: number; at: Date }[] }) {
  const steps = tracks[track];
  const when = (i: number) => (i === 0 ? started : moves.findLast((m) => m.track === track && m.to === i)?.at);
  return (
    <ol className="journey" style={{ "--steps": steps.length, "--done": at / (steps.length - 1) } as CSSProperties}>
      {steps.map((step, i) => {
        const date = i <= at ? when(i) : undefined;
        return (
          <li key={step} data-lit={i <= at || undefined} aria-current={i === at ? "step" : undefined} style={{ "--i": i } as CSSProperties}>
            <strong>{step}</strong>
            {date && <time dateTime={date.toISOString()}>{day.format(date)}</time>}
          </li>
        );
      })}
    </ol>
  );
}
