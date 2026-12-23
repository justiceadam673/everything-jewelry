"use client";

import Link from "next/link";
import { pieceOf } from "@/lib/pieces";
import { useStore } from "@/lib/store";
import { PieceCard } from "./PieceCard";

export function Saved() {
  const saved = useStore().saved.flatMap((id) => pieceOf(id) ?? []);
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
