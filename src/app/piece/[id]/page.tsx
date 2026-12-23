import type { Metadata } from "next";
import { Suspense, type CSSProperties } from "react";
import { notFound } from "next/navigation";
import { Facts } from "@/components/Facts";
import { PieceFromLink, PieceView } from "@/components/PieceView";
import { Shelf } from "@/components/Shelf";
import { catalogue } from "@/lib/catalogue";
import { floorOf } from "@/lib/floors";
import { mixed, onFloor, pieceIn, soldOut, wears } from "@/lib/pieces";
import { picSrc } from "@/lib/pics";
import { listed, site, trail } from "@/lib/seo";

// Pieces added later get their page the first time someone opens it.
export const generateStaticParams = async () => (await catalogue()).map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: PageProps<"/piece/[id]">): Promise<Metadata> {
  const piece = pieceIn(await catalogue(), (await params).id);
  if (!piece) return {};
  return {
    // Samples stay out of search. A shared link to a real piece shows its photo.
    ...(!piece.sample && { ...listed(`/piece/${piece.id}`), openGraph: { title: piece.name, description: piece.detail, images: [picSrc(piece.colours[0].img, "large")] } }),
    title: piece.name,
    description: piece.about?.slice(0, 300) ?? piece.detail,
  };
}

export default async function PiecePage({ params }: PageProps<"/piece/[id]">) {
  const { id } = await params;
  const pieces = await catalogue();
  const piece = pieceIn(pieces, id);
  const floor = piece && floorOf(piece.floor);
  if (!piece || !floor) notFound();
  const others = onFloor(pieces, floor.id).filter((p) => p !== piece);
  const near = [...others.filter((p) => p.shelf === piece.shelf), ...others.filter((p) => p.shelf !== piece.shelf)].slice(0, 10);
  const wearer = piece.for === "everyone" ? null : piece.for;
  const goes = mixed(pieces, 8, (p) => p.floor !== floor.id && wears(p, wearer) && p.colours.some((c) => c.id === piece.colours[0].id));
  return (
    <div style={{ "--wall": floor.wall, "--deep": floor.deep, "--stone": floor.stone, "--glow": floor.glow, "--on": floor.ink } as CSSProperties}>
      {!piece.sample && (
        <>
          <Facts data={trail(["Everything Jewelry", "/"], [floor.name, `/floor/${floor.id}`], [piece.name, `/piece/${piece.id}`])} />
          <Facts
            data={{
              "@context": "https://schema.org",
              "@type": "Product",
              name: piece.name,
              description: piece.about ?? piece.detail,
              image: piece.colours.flatMap((c) => [c.img, ...(c.more ?? [])]).map((img) => new URL(picSrc(img, "large"), site).href),
              offers: { "@type": "Offer", url: `${site}/piece/${piece.id}`, price: piece.price, priceCurrency: "NGN", availability: `https://schema.org/${piece.preorder ? "PreOrder" : soldOut(piece) ? "OutOfStock" : "InStock"}` },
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
