import type { CSSProperties } from "react";
import { floorOf, type FloorId } from "@/lib/floors";
import { naira } from "@/lib/pieces";
import { Pic } from "./Pic";

export type ShownLine = { piece: string; floor?: FloorId; name: string; colour: string; colourName: string; img: string; size: string | null; sizeLabel: string | null; count: number; price: number; preorder: boolean };

export function Lines({ lines }: { lines: ShownLine[] }) {
  return (
    <ul className="lines">
      {lines.map((l) => (
        <li key={`${l.piece} ${l.colour} ${l.size}`}>
          <span className="drawer-pic" style={{ background: floorOf(l.floor ?? "jewelry")?.wall } as CSSProperties}>
            <Pic img={l.img} alt="" sizes="72px" />
          </span>
          <div>
            <strong>{l.name}</strong>
            <p>{[l.colourName, l.size && `${l.sizeLabel} ${l.size}`, l.count > 1 && `${l.count} of them`, l.preorder && "Pre-order"].filter(Boolean).join(", ")}</p>
          </div>
          <span>{naira(l.price * l.count)}</span>
        </li>
      ))}
    </ul>
  );
}
