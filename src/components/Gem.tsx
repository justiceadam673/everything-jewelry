import type { CSSProperties } from "react";
import type { Floor } from "@/lib/floors";
import { facets, mix } from "@/lib/gem";

/** A cut stone drawn facet by facet. "live" lets light run across it. */
export function Gem({ floor, live, className = "" }: { floor: Pick<Floor, "cut" | "deep" | "stone" | "glow">; live?: boolean; className?: string }) {
  return (
    <svg viewBox="-104 -106 208 212" aria-hidden="true" className={`gem ${live ? "gem-live" : ""} ${className}`}>
      {facets(floor.cut).map(({ points, light }, i) => (
        <polygon
          key={i}
          points={points}
          fill={light < 0.5 ? mix(floor.deep, floor.stone, light * 2) : mix(floor.stone, floor.glow, light * 2 - 1)}
          style={live ? ({ "--i": (i * 7) % 24 } as CSSProperties) : undefined}
        />
      ))}
    </svg>
  );
}
