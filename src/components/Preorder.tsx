import Image from "next/image";
import Link from "next/link";
import { DEPOSIT } from "@/lib/terms";
import { Glint } from "./Crown";
import { Mark } from "./Mark";

const steps = [
  ["Reserve your piece", `Choose it, pick your size and hold it with a ${DEPOSIT}% deposit.`],
  ["Follow it to you", "See when it is made, shipped and cleared."],
  ["Pay the balance", "Settle the rest when it arrives, then we deliver."],
];

export function Preorder({ title: Title = "h2", link = true }: { title?: "h1" | "h2"; link?: boolean }) {
  return (
    <section className="preorder band">
      <div className="jewel">
        <Mark name="jewelRing" on="dark" className="jewel-ring" />
        <Image src="/pieces/crownring.webp" alt="The crowned diamond seen from above, inside a turning ring of jewels" width={900} height={900} unoptimized />
        <Glint left={34} top={44} size={38} delay={1} />
        <Glint left={62} top={58} size={30} delay={2.8} />
      </div>
      <div>
        <Title>Pre-order before it lands</Title>
        <ol>
          {steps.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        {link && (
          <Link href="/pre-order" className="button gold">
            See pre-order pieces
          </Link>
        )}
      </div>
    </section>
  );
}
