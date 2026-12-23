import Link from "next/link";
import { floors } from "@/lib/floors";
import { FloorLink } from "./Lift";
import { Mark } from "./Mark";

export function Footer() {
  return (
    <footer className="foot band">
      <div className="foot-brand">
        <Mark name="crownCut" on="ink" motion="fire" />
        <p>Everything Jewelry</p>
      </div>
      <nav aria-label="Footer">
        <ul>
          {floors.map((f) => (
            <li key={f.id}>
              <FloorLink id={f.id}>{f.name}</FloorLink>
            </li>
          ))}
        </ul>
        <ul>
          <li>
            <Link href="/catalogue">Catalogue</Link>
          </li>
          <li>
            <Link href="/catalogue?for=women">Women</Link>
          </li>
          <li>
            <Link href="/catalogue?for=men">Men</Link>
          </li>
          <li>
            <Link href="/pre-order">Pre-order</Link>
          </li>
          <li>
            <Link href="/imports">Imports</Link>
          </li>
          <li>
            <Link href="/saved">Saved</Link>
          </li>
          <li>
            <Link href="/order">Your orders</Link>
          </li>
        </ul>
      </nav>
      <p>Sample pieces and prices.</p>
    </footer>
  );
}
