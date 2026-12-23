import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { DeskDoor } from "@/components/DeskDoor";
import { DeskTop } from "@/components/DeskTop";
import { Pic } from "@/components/Pic";
import { Send } from "@/components/Send";
import { allKept, hiddenFloors, type Kept } from "@/lib/catalogue";
import { atDesk } from "@/lib/desk";
import { floorOf, floors } from "@/lib/floors";
import { payMode } from "@/lib/mode";
import { naira } from "@/lib/pieces";
import { samples } from "@/lib/samples";
import { setSamples, setShown } from "../actions";

export const metadata: Metadata = { title: "Your pieces", robots: { index: false, follow: false } };

export default async function PiecesPage() {
  await connection();
  if (payMode() === "closed" || !(await atDesk()))
    return (
      <>
        <h1 className="page-title band">Your pieces</h1>
        <DeskDoor back="/desk/pieces" />
      </>
    );
  const [pieces, hidden] = await Promise.all([allKept(), hiddenFloors()]);
  return (
    <>
      <DeskTop title="Your pieces" at="pieces" />
      <div className="desk band">
        <Link href="/desk/pieces/new" className="button gold desk-add">
          Add a piece
        </Link>
        {pieces.length ? (
          <ul className="own">
            {pieces.map((p) => (
              <Own key={p._id} piece={p} />
            ))}
          </ul>
        ) : (
          <p>You have not added a piece yet. The store is showing samples until you do.</p>
        )}
        {payMode() !== "live" && (
          <section className="desk-order">
            <h2>Sample pieces</h2>
            <p>These fill the shelves until you have your own. Take them off a floor once your pieces are on it. You can put them back.</p>
            <ul className="sample-floors">
              {floors.map((f) => {
                const off = hidden.includes(f.id);
                const own = pieces.filter((p) => p.floor === f.id && p.shown).length;
                return (
                  <li key={f.id}>
                    <strong>{f.name}</strong>
                    <span>
                      {own} of yours, {off ? "samples off" : `${samples.filter((s) => s.floor === f.id).length} samples`}
                    </span>
                    <form action={setSamples.bind(null, f.id, !off)}>
                      <Send className="quiet">
                        {off ? "Put samples back" : "Take samples off"}
                        <span className="sr"> {f.name}</span>
                      </Send>
                    </form>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

function Own({ piece }: { piece: Kept }) {
  const floor = floorOf(piece.floor)!;
  const left = piece.stock.reduce((n, s) => n + s.count, 0);
  const href = `/desk/pieces/${piece._id}`;
  return (
    <li>
      <Link href={href} className="drawer-pic" tabIndex={-1} aria-hidden="true" style={{ background: floor.wall }}>
        <Pic img={piece.colours[0].photos[0]} alt="" sizes="88px" />
      </Link>
      <div>
        <Link href={href}>{piece.name}</Link>
        <p>
          {floor.name}, {naira(piece.price)}
        </p>
        <p className={!piece.preorder && left < 1 ? "need" : undefined}>
          {piece.preorder ? "Pre-order" : left < 1 ? "Sold out" : `${left} in stock`}
          {!piece.shown && ", hidden from the store"}
        </p>
      </div>
      <form action={setShown.bind(null, piece._id, !piece.shown)}>
        <Send className="quiet">
          {piece.shown ? "Hide" : "Show"}
          <span className="sr"> {piece.name}</span>
        </Send>
      </form>
    </li>
  );
}
