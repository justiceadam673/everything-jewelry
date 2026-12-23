import type { CSSProperties } from "react";
import Link from "next/link";
import { Crown } from "@/components/Crown";
import { Gem } from "@/components/Gem";
import { Hall } from "@/components/Hall";
import { ImportDesk } from "@/components/ImportDesk";
import { FloorLink } from "@/components/Lift";
import { Pic } from "@/components/Pic";
import { Preorder } from "@/components/Preorder";
import { Shelf } from "@/components/Shelf";
import { floors } from "@/lib/floors";
import { mixed } from "@/lib/pieces";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-title">
          <h1>Worth more than diamond itself</h1>
        </div>
        <Crown />
        <div className="hero-text">
          <p>Seven floors of jewelry, shoes, bags, watches, fragrance, eyewear and leather, for women and men. Buy it, pre-order it, or have us import it.</p>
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
        <Shelf title="For her" pieces={mixed(12, (p) => p.for === "women")} href="/catalogue?for=women" />
        <Shelf title="For him" pieces={mixed(12, (p) => p.for === "men")} href="/catalogue?for=men" />
      </div>
      <Preorder />
      <ImportDesk />
    </>
  );
}
