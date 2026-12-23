import Image from "next/image";
import { Crown, Glint } from "@/components/Crown";
import { ImportDesk } from "@/components/ImportDesk";
import { Mark } from "@/components/Mark";
import { BagButton, BagDrawer, ShopGrid, ShopLink, ShopProvider } from "@/components/Shop";

const steps = [
  ["Reserve your piece", "Choose it, pick your size and hold it with a deposit."],
  ["Follow it to you", "See when it is made, shipped and cleared."],
  ["Pay the balance", "Settle the rest when it arrives, then we deliver."],
];

export default function Home() {
  return (
    <ShopProvider>
      <header className="top band" id="top">
        <a href="#top" className="brand">
          <Mark name="crownCut" motion="assemble" />
          Everything Jewelry
        </a>
        <nav aria-label="Main">
          <ShopLink filter="women">Women</ShopLink>
          <ShopLink filter="men">Men</ShopLink>
          <a href="#preorder">Pre-order</a>
          <a href="#imports">Imports</a>
        </nav>
        <BagButton />
      </header>
      <main>
        <section className="hero">
          <div className="hero-title">
            <h1>Worth more than diamond itself</h1>
          </div>
          <Crown />
          <div className="hero-text">
            <p>
              Rings, chains, earrings, watches and more, for women and men. Buy what is in stock, pre-order what is coming, or have us import the
              piece you found.
            </p>
            <div className="buttons">
              <ShopLink filter="all" className="button">
                Shop jewelry
              </ShopLink>
              <a href="#imports" className="button outline">
                Import a piece
              </a>
            </div>
          </div>
        </section>
        <ShopGrid />
        <section id="preorder" className="preorder band">
          <div className="jewel">
            <Mark name="jewelRing" on="dark" className="jewel-ring" />
            <Image src="/pieces/crownring.webp" alt="The crowned diamond seen from above, inside a turning ring of jewels" width={900} height={900} sizes="(max-width: 900px) 70vw, 420px" />
            <Glint left={34} top={44} size={38} delay={1} />
            <Glint left={62} top={58} size={30} delay={2.8} />
          </div>
          <div>
            <h2>Pre-order before it lands</h2>
            <ol>
              {steps.map(([title, text]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <ShopLink filter="preorder" className="button gold">
              See pre-order pieces
            </ShopLink>
          </div>
        </section>
        <ImportDesk />
      </main>
      <footer className="foot band">
        <div className="foot-brand">
          <Mark name="crownCut" on="ink" motion="fire" />
          <p>Everything Jewelry</p>
        </div>
        <nav aria-label="Footer">
          <ShopLink filter="all">Shop</ShopLink>
          <a href="#preorder">Pre-order</a>
          <a href="#imports">Imports</a>
          <a href="#top">Back to top</a>
        </nav>
      </footer>
      <BagDrawer />
    </ShopProvider>
  );
}
