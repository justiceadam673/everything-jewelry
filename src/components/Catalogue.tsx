"use client";

import { useSearchParams } from "next/navigation";
import { floorOf, floors } from "@/lib/floors";
import { families, find } from "@/lib/find";
import { wears } from "@/lib/pieces";
import { PieceCard } from "./PieceCard";
import { usePieces } from "./Pieces";

const prices = [
  { id: "150", name: "Under ₦150,000", from: 0, to: 150_000 },
  { id: "500", name: "₦150,000 to ₦500,000", from: 150_000, to: 500_000 },
  { id: "1500", name: "₦500,000 to ₦1,500,000", from: 500_000, to: 1_500_000 },
  { id: "more", name: "Over ₦1,500,000", from: 1_500_000, to: Infinity },
];

export function CatalogueFromLink() {
  return <Catalogue params={useSearchParams()} />;
}

/** The catalogue as the link asks for it. With no params it is the whole store, which is also what search engines read. */
export function Catalogue({ params }: { params?: URLSearchParams }) {
  const pieces = usePieces();
  const get = (k: string) => params?.get(k) ?? null;
  const set = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) if (v) next.set(k, v);
      else next.delete(k);
    window.history.replaceState(null, "", next.size ? `?${next}` : location.pathname);
  };
  const floor = floorOf(get("floor") ?? "");
  const shelf = floor?.shelves.find((s) => s.id === get("shelf"));
  const who = get("for");
  const family = families.find((f) => f.id === get("colour"));
  const price = prices.find((p) => p.id === get("price"));
  const soon = get("preorder") === "yes";
  const q = get("q") ?? "";
  const order = get("order");

  const hits = find(q, pieces).flatMap(({ piece, colour }) => {
    if (floor && piece.floor !== floor.id) return [];
    if (shelf && piece.shelf !== shelf.id) return [];
    if (!wears(piece, who) || (soon && !piece.preorder)) return [];
    if (price && !(piece.price >= price.from && piece.price < price.to)) return [];
    const i = family ? piece.colours.findIndex((c) => family.has.includes(c.id)) : piece.colours.indexOf(colour);
    return i < 0 ? [] : [{ piece, start: i }];
  });
  if (order === "low") hits.sort((a, b) => a.piece.price - b.piece.price);
  if (order === "high") hits.sort((a, b) => b.piece.price - a.piece.price);
  const filtered = [...(params?.keys() ?? [])].some((k) => k !== "order");

  return (
    <div className="catalogue">
      <div className="filters band" role="group" aria-label="Filter the catalogue">
        <div className="chips">
          <button type="button" aria-pressed={!floor} onClick={() => set({ floor: null, shelf: null })}>
            All floors
          </button>
          {floors.map((f) => (
            <button key={f.id} type="button" aria-pressed={f === floor} style={f === floor ? { background: f.wall, color: f.ink, borderColor: f.wall } : undefined} onClick={() => set({ floor: f.id, shelf: null })}>
              {f.name}
            </button>
          ))}
        </div>
        <div className="picks">
          <input type="search" aria-label="Search the catalogue" placeholder="Search" value={q} onChange={(e) => set({ q: e.target.value || null })} />
          {floor && (
            <Pick label="Shelf" value={shelf?.id} none="Every shelf" options={floor.shelves} onPick={(v) => set({ shelf: v })} />
          )}
          <Pick label="For" value={who} none="For everyone" options={[{ id: "women", name: "For women" }, { id: "men", name: "For men" }]} onPick={(v) => set({ for: v })} />
          <Pick label="Price" value={price?.id} none="Any price" options={prices} onPick={(v) => set({ price: v })} />
          <Pick label="Order" value={order} none="Store order" options={[{ id: "low", name: "Lowest price first" }, { id: "high", name: "Highest price first" }]} onPick={(v) => set({ order: v })} />
          <label className="tick">
            <input type="checkbox" checked={soon} onChange={(e) => set({ preorder: e.target.checked ? "yes" : null })} />
            Pre-order only
          </label>
        </div>
        <div className="swatches" role="group" aria-label="Colour">
          {families.map((f) => (
            <button key={f.id} type="button" aria-label={f.name} title={f.name} aria-pressed={f === family} style={{ background: f.hex }} onClick={() => set({ colour: f === family ? null : f.id })} />
          ))}
        </div>
      </div>
      <div className="band count-line">
        <p aria-live="polite">
          {hits.length} {hits.length === 1 ? "piece" : "pieces"}
        </p>
        {filtered && (
          <button type="button" className="quiet" onClick={() => window.history.replaceState(null, "", location.pathname)}>
            Clear filters
          </button>
        )}
      </div>
      <h2 className="sr">Pieces</h2>
      {hits.length ? (
        <ul className="cards band">
          {hits.map(({ piece, start }, i) => (
            <PieceCard key={`${piece.id} ${start}`} piece={piece} start={start} eager={i < 4} />
          ))}
        </ul>
      ) : (
        <p className="nothing band">Nothing on the shelves matches all of that. Clear a filter to see more.</p>
      )}
    </div>
  );
}

function Pick({ label, value, none, options, onPick }: { label: string; value?: string | null; none: string; options: { id: string; name: string }[]; onPick: (v: string | null) => void }) {
  return (
    <select aria-label={label} value={value ?? ""} data-on={value ? true : undefined} onChange={(e) => onPick(e.target.value || null)}>
      <option value="">{none}</option>
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  );
}
