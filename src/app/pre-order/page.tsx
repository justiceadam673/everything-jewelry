import type { Metadata } from "next";
import { PieceCard } from "@/components/PieceCard";
import { Preorder } from "@/components/Preorder";
import { catalogue } from "@/lib/catalogue";
import { listed } from "@/lib/seo";

export const metadata: Metadata = {
  ...listed("/pre-order"),
  title: "Pre-order jewelry, shoes and bags",
  description: "How pre-orders work at Everything Jewelry: a deposit holds your piece, and the balance is due when it arrives.",
};

export default async function PreorderPage() {
  const coming = (await catalogue()).filter((p) => p.preorder);
  return (
    <>
      <Preorder title="h1" link={false} />
      {coming.length > 0 && (
        <>
          <h2 className="page-title band">On their way</h2>
          <ul className="cards band">
            {coming.map((p) => (
              <PieceCard key={p.id} piece={p} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
