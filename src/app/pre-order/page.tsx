import type { Metadata } from "next";
import { PieceCard } from "@/components/PieceCard";
import { Preorder } from "@/components/Preorder";
import { pieces } from "@/lib/pieces";
import { listed } from "@/lib/seo";

export const metadata: Metadata = {
  ...listed("/pre-order"),
  title: "Pre-order jewelry, shoes and bags",
  description: "How pre-orders work at Everything Jewelry: a deposit holds your piece, and the balance is due when it arrives.",
};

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
