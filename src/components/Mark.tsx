import type { CSSProperties } from "react";
import { marks, type MarkName } from "@/lib/marks";

type Props = {
  name: MarkName;
  on?: "light" | "dark" | "ink";
  /** "assemble" flies the facets together, "fire" lets light run across them. */
  motion?: "assemble" | "fire";
  label?: string;
  className?: string;
};

export function Mark({ name, on = "light", motion, label, className = "" }: Props) {
  const { viewBox, facets } = marks[name];
  return (
    <svg
      viewBox={viewBox}
      className={`mark ${motion ? `mark-${motion}` : ""} ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {facets.map(([points, dark, light, mono], i) => {
        const [x, y] = points.split(" ")[0].split(",").map(Number);
        const style = motion
          ? ({
              "--dx": `${Math.round((x - 120) * 0.7)}px`,
              "--dy": `${Math.round((y - 120) * 0.7)}px`,
              "--i": i,
            } as CSSProperties)
          : undefined;
        return (
          <polygon
            key={points}
            points={points}
            fill={on === "ink" ? "#1C1408" : on === "dark" ? dark : light}
            fillOpacity={on === "ink" ? mono : undefined}
            style={style}
          />
        );
      })}
    </svg>
  );
}
