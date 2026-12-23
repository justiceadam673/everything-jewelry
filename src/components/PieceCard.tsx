"use client";

import { useRef, useState, ViewTransition, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { floorOf } from "@/lib/floors";
import { leftOf, naira, soldOut, type Piece } from "@/lib/pieces";
import { SaveButton, useAdd } from "./Bag";
import { Pic } from "./Pic";
import { useSampleMark } from "./Pieces";

/** A piece in the catalogue: standing on its shelf, in the light of its own floor. */
export function PieceCard({ piece, start = 0, eager }: { piece: Piece; start?: number; eager?: boolean }) {
  const [at, setAt] = useState(start);
  const box = useRef<HTMLDivElement>(null);
  const add = useAdd();
  const router = useRouter();
  const colour = piece.colours[at];
  const floor = floorOf(piece.floor)!;
  const mark = useSampleMark(piece);
  const gone = soldOut(piece);
  const left = leftOf(piece, colour.id);
  const href = `/piece/${piece.id}${at ? `?colour=${colour.id}` : ""}`;
  return (
    <li className="card" style={{ "--wall": floor.wall, "--deep": floor.deep, "--stone": floor.stone } as CSSProperties}>
      <div className="card-pic" ref={box}>
        <Link href={href} tabIndex={-1} aria-hidden="true" className={piece.hangs ? "stand hangs" : "stand"}>
          <ViewTransition name={`piece-${piece.id}`} share="morph" default="none">
            <Pic key={colour.img} img={colour.img} alt="" eager={eager} />
          </ViewTransition>
        </Link>
        {(gone || piece.preorder || mark) && <span className="flag">{gone ? "Sold out" : [mark && "Sample", piece.preorder && "Pre-order"].filter(Boolean).join(", ")}</span>}
        <SaveButton id={piece.id} name={piece.name} />
      </div>
      <h3>
        <Link href={href}>{piece.name}</Link>
      </h3>
      <p>{piece.detail}</p>
      <div className="swatches">
        {piece.colours.length > 1 ? (
          piece.colours.map((c, i) => (
            <button key={c.id} type="button" aria-label={`Show ${piece.name} in ${c.name}`} aria-pressed={i === at} style={{ background: c.hex }} onClick={() => setAt(i)} />
          ))
        ) : (
          <span>{colour.name}</span>
        )}
      </div>
      <div className="card-buy">
        <strong>{naira(piece.price)}</strong>
        <button
          type="button"
          onClick={() => {
            if (piece.sizes || left < 1) router.push(href);
            else add({ piece: piece.id, colour: colour.id, size: null }, box.current?.querySelector("img") ?? null, left);
          }}
        >
          {left < 1 ? "See it" : piece.sizes ? "Pick a size" : piece.preorder ? "Pre-order" : "Add"}
          <span className="sr"> {piece.name}</span>
        </button>
      </div>
    </li>
  );
}
