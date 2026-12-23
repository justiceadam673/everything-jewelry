"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { naira, soldOut, type Piece } from "@/lib/pieces";
import { Pic } from "./Pic";
import { usePieces } from "./Pieces";

/** A lit shelf with pieces standing on it. Scrolls sideways when it is full. */
export function Shelf({ title, pieces, href, level = 2 }: { title: string; pieces: Piece[]; href?: string; level?: 2 | 3 }) {
  const real = usePieces().some((p) => !p.sample);
  const row = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });
  // A short shelf also shows its pieces in their other colours
  const shown = (pieces.length < 6 ? [0, 1, 2, 3] : [0]).flatMap((k) => pieces.flatMap((piece) => (piece.colours[k] ? [{ piece, colour: piece.colours[k], first: k === 0 }] : [])));
  const Title = `h${level}` as "h2" | "h3";

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const check = () => setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    check();
    el.addEventListener("scroll", check, { passive: true });
    const size = new ResizeObserver(check);
    size.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      size.disconnect();
    };
  }, []);
  if (!pieces.length) return null;
  const slide = (way: number) => row.current?.scrollBy({ left: way * row.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="shelf reveal" aria-label={title}>
      <header className="band">
        <Title>{title}</Title>
        {href && (
          <Link href={href} className="text-link">
            See all in the catalogue
          </Link>
        )}
        {!(ends.start && ends.end) && (
          <div className="shelf-move">
            <button type="button" aria-label={`Back along ${title}`} disabled={ends.start} onClick={() => slide(-1)}>
              <Arrow back />
            </button>
            <button type="button" aria-label={`Along ${title}`} disabled={ends.end} onClick={() => slide(1)}>
              <Arrow />
            </button>
          </div>
        )}
      </header>
      <div className="shelf-board">
        <ul ref={row} className="shelf-row">
          {shown.map(({ piece: p, colour, first }, i) => (
            <li key={colour.img} style={{ "--i": Math.min(i, 7) } as CSSProperties}>
              <Link href={`/piece/${p.id}${first ? "" : `?colour=${colour.id}`}`} className={p.hangs ? "stand hangs" : "stand"}>
                <Pic img={colour.img} alt={first ? "" : colour.name} />
                <span className="tag">
                  <strong>{p.name}</strong>
                  <span>
                    {naira(p.price)}
                    {p.preorder && ", pre-order"}
                    {soldOut(p) && ", sold out"}
                    {p.sample && real && ", sample"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Arrow({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style={back ? { rotate: "180deg" } : undefined}>
      <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
