import type { Metadata } from "next";
import Link from "next/link";
import { catalogue } from "@/lib/catalogue";
import { floors } from "@/lib/floors";
import { onFloor, wears } from "@/lib/pieces";
import { listed } from "@/lib/seo";
import { Shelf } from "./Shelf";

const text = {
  women: {
    title: "Women's jewelry, shoes, bags and watches",
    intro: "Rings and tiaras, heels and flats, handbags, watches, perfume and frames, one shelf from each floor.",
  },
  men: {
    title: "Men's jewelry, shoes, bags and watches",
    intro: "Chains and cufflinks, loafers and sneakers, cases, watches, cologne and belts, one shelf from each floor.",
  },
};
type Who = keyof typeof text;

export const forWhom = (who: Who): Metadata => ({ ...listed(`/${who}`), title: text[who].title, description: `${text[who].intro} See the whole range at Everything Jewelry.` });

/** Everything for one wearer, shelf by shelf. */
export async function ForWhom({ who }: { who: Who }) {
  const pieces = await catalogue();
  return (
    <>
      <header className="page-head band">
        <h1>{who === "women" ? "For women" : "For men"}</h1>
        <p className="lead">{text[who].intro}</p>
        <Link href={`/catalogue?for=${who}`} className="text-link">
          Filter by price, colour or floor
        </Link>
      </header>
      <div className="shelves home-shelves">
        {floors.map((f) => (
          <Shelf key={f.id} title={f.name} pieces={onFloor(pieces, f.id).filter((p) => wears(p, who))} href={`/catalogue?floor=${f.id}&for=${who}`} />
        ))}
      </div>
    </>
  );
}
