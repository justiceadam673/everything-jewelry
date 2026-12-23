import type { Metadata } from "next";
import { Suspense, type CSSProperties } from "react";
import { notFound } from "next/navigation";
import { Facts } from "@/components/Facts";
import { PieceFromLink, PieceView } from "@/components/PieceView";
import { Shelf } from "@/components/Shelf";
import { floorOf } from "@/lib/floors";
import { mixed, onFloor, pieceOf, pieces, wears } from "@/lib/pieces";
import { listed, listPieces, site, trail } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => pieces.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: PageProps<"/piece/[id]">): Promise<Metadata> {
  const piece = pieceOf((await params).id);
  return { ...(listPieces && piece ? listed(`/piece/${piece.id}`) : {}), title: piece?.name, description: piece?.detail };
}

export default async function PiecePage({ params }: PageProps<"/piece/[id]">) {
  const { id } = await params;
  const piece = pieceOf(id);
  const floor = piece && floorOf(piece.floor);
  if (!piece || !floor) notFound();
  const others = onFloor(floor.id).filter((p) => p !== piece);
  const near = [...others.filter((p) => p.shelf === piece.shelf), ...others.filter((p) => p.shelf !== piece.shelf)].slice(0, 10);
  const wearer = piece.for === "everyone" ? null : piece.for;
  const goes = mixed(8, (p) => p.floor !== floor.id && wears(p, wearer) && p.colours.some((c) => c.id === piece.colours[0].id));
  return (
    <div style={{ "--wall": floor.wall, "--deep": floor.deep, "--stone": floor.stone, "--glow": floor.glow, "--on": floor.ink } as CSSProperties}>
      {listPieces && (
        <>
          <Facts data={trail(["Everything Jewelry", "/"], [floor.name, `/floor/${floor.id}`], [piece.name, `/piece/${piece.id}`])} />
          <Facts
            data={{
              "@context": "https://schema.org",
              "@type": "Product",
              name: piece.name,
              description: piece.detail,
              image: piece.colours.map((c) => `${site}/pieces/${c.img}.webp`),
              offers: { "@type": "Offer", url: `${site}/piece/${piece.id}`, price: piece.price, priceCurrency: "NGN", availability: `https://schema.org/${piece.preorder ? "PreOrder" : "InStock"}` },
            }}
          />
        </>
      )}
      <Suspense fallback={<PieceView id={id} asked={null} />}>
        <PieceFromLink id={id} />
      </Suspense>
      <div className="shelves">
        <Shelf title={`More from ${floor.name.toLowerCase()}`} pieces={near} href={`/catalogue?floor=${floor.id}`} />
        {goes.length > 2 && <Shelf title={`Also in ${piece.colours[0].name.toLowerCase()}`} pieces={goes} />}
      </div>
    </div>
  );
}
