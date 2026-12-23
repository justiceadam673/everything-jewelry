import type { Metadata } from "next";
import { PieceCard } from "@/components/PieceCard";
import { Preorder } from "@/components/Preorder";
import { pieces } from "@/lib/pieces";

export const metadata: Metadata = { title: "Pre-order" };

export default function PreorderPage() {
  return (
    <>
      <Preorder title="h1" link={false} />
      <h2 className="page-title band">On their way</h2>
      <ul className="cards band">
        {pieces.filter((p) => p.preorder).map((p) => (
          <PieceCard key={p.id} piece={p} />
        ))}
      </ul>
    </>
  );
}
