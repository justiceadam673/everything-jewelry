"use client";

import type { CSSProperties, ReactNode } from "react";
import type { Floor } from "@/lib/floors";

/** Sets the colours of a floor on everything inside, and lets the scene lean towards the pointer. */
export function Stage({ floor, className, children }: { floor: Floor; className: string; children: ReactNode }) {
  return (
    <section
      className={className}
      style={{ "--wall": floor.wall, "--deep": floor.deep, "--stone": floor.stone, "--glow": floor.glow, "--on": floor.ink } as CSSProperties}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", String(((e.clientX - b.left) / b.width - 0.5) * 2));
        e.currentTarget.style.setProperty("--my", String(((e.clientY - b.top) / b.height - 0.5) * 2));
      }}
    >
      {children}
    </section>
  );
}
