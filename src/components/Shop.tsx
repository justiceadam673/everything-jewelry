"use client";

import { createContext, use, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import { naira, pieces, type Piece } from "@/lib/pieces";
import { Mark } from "./Mark";

const filters = [
  { id: "all", label: "All" },
  { id: "women", label: "Women" },
  { id: "men", label: "Men" },
  { id: "preorder", label: "Pre-order" },
] as const;
type Filter = (typeof filters)[number]["id"];

type Shop = {
  filter: Filter;
  setFilter: (f: Filter) => void;
  bag: Piece[];
  toggle: (p: Piece) => void;
  drawer: RefObject<HTMLDialogElement | null>;
};
const ShopContext = createContext<Shop | null>(null);

function useShop() {
  const shop = use(ShopContext);
  if (!shop) throw new Error("useShop must be used inside ShopProvider");
  return shop;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [bag, setBag] = useState<Piece[]>([]);
  const drawer = useRef<HTMLDialogElement>(null);
  const value = useMemo<Shop>(
    () => ({
      filter,
      setFilter,
      bag,
      drawer,
      toggle: (p) => setBag((b) => (b.includes(p) ? b.filter((x) => x !== p) : [...b, p])),
    }),
    [filter, bag],
  );
  return <ShopContext value={value}>{children}</ShopContext>;
}

/** A link to the shop that also picks a filter. */
export function ShopLink({ filter, className, children }: { filter: Filter; className?: string; children: ReactNode }) {
  const { setFilter } = useShop();
  return (
    <a href="#shop" className={className} onClick={() => setFilter(filter)}>
      {children}
    </a>
  );
}

export function BagButton() {
  const { bag, drawer } = useShop();
  return (
    <button
      type="button"
      className="bag-button"
      aria-label={`Open bag, ${bag.length} ${bag.length === 1 ? "piece" : "pieces"}`}
      onClick={() => drawer.current?.showModal()}
    >
      Bag <span key={bag.length}>{bag.length}</span>
    </button>
  );
}

export function BagDrawer() {
  const { bag, toggle, drawer } = useShop();
  const close = () => drawer.current?.close();
  return (
    <dialog ref={drawer} className="drawer" aria-labelledby="bag-title" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="drawer-body">
        <header>
          <h2 id="bag-title">Your bag</h2>
          <button type="button" className="quiet" onClick={close}>
            Close
          </button>
        </header>
        {bag.length === 0 ? (
          <div className="drawer-empty">
            <Mark name="crownE" />
            <p>Nothing here yet. Add a piece and it will wait for you here.</p>
          </div>
        ) : (
          <>
            <ul>
              {bag.map((p) => (
                <li key={p.id}>
                  <Image src={`/pieces/${p.id}.webp`} alt="" width={88} height={88} />
                  <div>
                    <strong>{p.name}</strong>
                    <span>
                      {naira(p.price)}
                      {p.preorder && ", pre-order"}
                    </span>
                  </div>
                  <button type="button" className="quiet" aria-label={`Remove ${p.name}`} onClick={() => toggle(p)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <p className="drawer-total">
              <span>Total</span>
              <strong>{naira(bag.reduce((sum, p) => sum + p.price, 0))}</strong>
            </p>
            <p className="note">Checkout is not open yet.</p>
          </>
        )}
      </div>
    </dialog>
  );
}

export function ShopGrid() {
  const { filter, setFilter, bag, toggle } = useShop();
  const shown = pieces.filter((p) => filter === "all" || (filter === "preorder" ? p.preorder : p.for === filter));
  return (
    <section id="shop" className="shop band">
      <div className="shop-head">
        <h2>Pieces for her and for him</h2>
        <div role="group" aria-label="Show" className="filters">
          {filters.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <ul className="pieces">
        {shown.map((p) => {
          const inBag = bag.includes(p);
          const verb = inBag ? "In bag" : p.preorder ? "Pre-order" : "Add";
          return (
            <li key={p.id} className="piece">
              <div className="piece-pic">
                <Image
                  src={`/pieces/${p.id}.webp`}
                  alt={`${p.name}: ${p.detail.toLowerCase()}`}
                  width={720}
                  height={720}
                  sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw"
                />
              </div>
              <h3>{p.name}</h3>
              <p>{p.detail}</p>
              <div className="piece-buy">
                <span>{naira(p.price)}</span>
                <button type="button" aria-pressed={inBag} aria-label={`${verb}: ${p.name}`} onClick={() => toggle(p)}>
                  {verb}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="note">Sample pieces and prices.</p>
    </section>
  );
}
