import Link from "next/link";
import { catalogue } from "@/lib/catalogue";
import { floors } from "@/lib/floors";
import { FloorLink } from "./Lift";
import { Mark } from "./Mark";

export async function Footer() {
  const pieces = await catalogue();
  const samples = pieces.filter((p) => p.sample).length;
  const all = samples === pieces.length;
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
            <Link href="/women">Women</Link>
          </li>
          <li>
            <Link href="/men">Men</Link>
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
      {samples > 0 && <p>{all ? "Sample pieces and prices." : "Pieces marked as samples only show how the store will look."}</p>}
    </footer>
  );
}
