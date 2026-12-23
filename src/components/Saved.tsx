"use client";

import Link from "next/link";
import { pieceIn } from "@/lib/pieces";
import { useStore } from "@/lib/store";
import { PieceCard } from "./PieceCard";
import { usePieces } from "./Pieces";

export function Saved() {
  const pieces = usePieces();
  const saved = useStore().saved.flatMap((id) => pieceIn(pieces, id) ?? []);
  if (!saved.length)
    return (
      <div className="nothing band">
        <p>Tap the diamond on any piece and it will be kept here, in this browser.</p>
        <Link href="/catalogue" className="button">
          Open the catalogue
        </Link>
      </div>
    );
  return (
    <ul className="cards band">
      {saved.map((p) => (
        <PieceCard key={p.id} piece={p} />
      ))}
    </ul>
  );
}
