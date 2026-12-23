"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { floors } from "@/lib/floors";
import type { HallView } from "@/lib/hall";
import { Gem } from "./Gem";
import { FloorLink } from "./Lift";
import { usePieces } from "./Pieces";

/** A walk through the store in 3D. Scrolling moves you from room to room. */
export function Hall() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const white = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(-1);
  const [off, setOff] = useState(false);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const pieces = usePieces();

  useEffect(() => {
    const el = section.current;
    const view = canvas.current;
    if (!el || !view || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hall: HallView | null = null;
    let gone = false;
    let started = false;
    let near = false;
    const scroll = () => {
      const box = el.getBoundingClientRect();
      el.toggleAttribute("data-inside", box.top < 100);
      hall?.setProgress(Math.min(1, Math.max(0, -box.top / (box.height - innerHeight))));
    };
    const start = async () => {
      started = true;
      try {
        const { buildHall } = await import("@/lib/hall");
        if (gone) return;
        hall = buildHall({
          canvas: view,
          pieces,
          onFloor: setAt,
          onPick: (id) => router.push(`/piece/${id}`),
          onWhite: (n) => {
            if (white.current) white.current.style.opacity = String(n);
          },
        });
        scroll();
        hall.setActive(near);
        setReady(true);
      } catch {
        setOff(true); // no 3D here; the directory below shows the same seven floors
      }
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near && !started) start();
        hall?.setActive(near);
      },
      { rootMargin: "60% 0px" },
    );
    watch.observe(el);
    const size = new ResizeObserver(() => hall?.resize());
    size.observe(view);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      gone = true;
      watch.disconnect();
      size.disconnect();
      removeEventListener("scroll", scroll);
      hall?.dispose();
    };
  }, [router, pieces]);

  const go = (i: number) => {
    const el = section.current;
    if (!el) return;
    // Matches the walk in lib/hall.ts: the doors, then one leg for each room
    const legs = floors.length + 1.8;
    scrollTo({ top: el.offsetTop + ((i + 1.1) / legs) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };

  if (off) return null;
  const floor = floors[at];
  return (
    <section ref={section} className="hall" aria-label="A walk through the store" data-ready={ready || undefined}>
      <div className="hall-view">
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={white} className="hall-white" />
        <div className="hall-sign" data-shown={!floor || undefined} aria-hidden={!!floor}>
          <h2>{at < 0 ? "Seven floors behind these doors" : "That was all seven floors"}</h2>
          <p>{at < 0 ? "Keep scrolling to walk in" : "Pick one just below"}</p>
        </div>
        <div className="hall-plate" data-shown={floor ? true : undefined}>
          {floor && (
            <div key={floor.id} className="hall-floor">
              <Gem floor={floor} live />
              <div>
                <h2>{floor.name}</h2>
                <p>{floor.line}</p>
              </div>
              <FloorLink id={floor.id} className="button">
                Enter floor {floor.level}
              </FloorLink>
            </div>
          )}
        </div>
        <ol className="hall-lift" data-shown={floor ? true : undefined}>
          {[...floors].reverse().map((f) => (
            <li key={f.id}>
              <button type="button" aria-label={`Walk to ${f.name}`} aria-current={f === floor || undefined} tabIndex={floor ? 0 : -1} style={{ "--stone": f.stone } as CSSProperties} onClick={() => go(f.level - 1)}>
                {f.level}
              </button>
            </li>
          ))}
        </ol>
        <a href="#directory" className="hall-skip">
          Skip the walk
        </a>
      </div>
    </section>
  );
}
