import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Crown } from "@/components/Crown";
import { Facts } from "@/components/Facts";
import { Gem } from "@/components/Gem";
import { Hall } from "@/components/Hall";
import { ImportDesk } from "@/components/ImportDesk";
import { FloorLink } from "@/components/Lift";
import { Pic } from "@/components/Pic";
import { Preorder } from "@/components/Preorder";
import { Shelf } from "@/components/Shelf";
import { catalogue } from "@/lib/catalogue";
import { floors } from "@/lib/floors";
import { mixed } from "@/lib/pieces";
import { listed, site } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const samples = (await catalogue()).some((p) => p.sample);
  return {
    ...listed("/"),
    title: { absolute: "Everything Jewelry | Jewelry, shoes, bags and watches" },
    description: `Everything Jewelry is a seven-floor online store: jewelry, shoes, bags, watches, fragrance, eyewear and leather for women and men.${samples ? " Now showing sample pieces, with prices in naira." : " Prices in naira."}`,
  };
}

// Tells Google the store's name and logo.
const about = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${site}/#site`, name: "Everything Jewelry", url: `${site}/`, publisher: { "@id": `${site}/#store` } },
    { "@type": "Organization", "@id": `${site}/#store`, name: "Everything Jewelry", url: `${site}/`, logo: `${site}/apple-icon.png` },
  ],
};

export default async function Home() {
  const pieces = await catalogue();
  return (
    <>
      <Facts data={about} />
      <section className="hero">
        <div className="hero-title">
          <h1>Worth more than diamond itself</h1>
        </div>
        <Crown />
        <div className="hero-text">
          <p>Everything Jewelry is seven floors of jewelry, shoes, bags, watches, fragrance, eyewear and leather, for women and men. Buy it, pre-order it, or have us import it.</p>
          <div className="buttons">
            <Link href="/catalogue" className="button">
              Open the catalogue
            </Link>
            <a href="#directory" className="button outline">
              See the floors
            </a>
          </div>
        </div>
      </section>
      <Hall />
      <section id="directory" className="directory">
        <h2 className="band">Pick your floor</h2>
        <ul>
          {floors.map((f) => (
            <li key={f.id} style={{ "--wall": f.wall, "--deep": f.deep, "--stone": f.stone, "--on": f.ink } as CSSProperties}>
              <FloorLink id={f.id}>
                <Gem floor={f} live />
                <Pic img={f.star} alt="" sizes="(max-width: 900px) 40vw, 420px" />
                <span className="directory-name">
                  <span>{f.level}</span>
                  <strong>{f.name}</strong>
                </span>
              </FloorLink>
            </li>
          ))}
        </ul>
      </section>
      <div className="shelves home-shelves">
        <Shelf title="For her" pieces={mixed(pieces, 12, (p) => p.for === "women")} href="/women" />
        <Shelf title="For him" pieces={mixed(pieces, 12, (p) => p.for === "men")} href="/men" />
      </div>
      <Preorder />
      <ImportDesk />
    </>
  );
}
