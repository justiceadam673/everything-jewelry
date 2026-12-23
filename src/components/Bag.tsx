"use client";

import { createContext, use, useMemo, useRef, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { floorOf } from "@/lib/floors";
import { naira } from "@/lib/pieces";
import { addLine, setCount, toggleSaved, useStore, type Line } from "@/lib/store";
import { inBag, MOST_OF_ONE, sums } from "@/lib/terms";
import { Mark } from "./Mark";
import { Pic } from "./Pic";
import { usePieces } from "./Pieces";

type Bag = { drawer: RefObject<HTMLDialogElement | null>; button: RefObject<HTMLButtonElement | null> };
const BagContext = createContext<Bag | null>(null);
export function useBag() {
  const bag = use(BagContext);
  if (!bag) throw new Error("useBag must be used inside BagProvider");
  return bag;
}

export function BagProvider({ children }: { children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const value = useMemo(() => ({ drawer, button }), []);
  return (
    <BagContext value={value}>
      {children}
      <BagDrawer />
    </BagContext>
  );
}

/** Sends a copy of the picture on an arc into the bag button. */
export function flyToBag(from: Element | null, to: Element | null) {
  if (!from || !to || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (!a.width || a.bottom < 0 || a.top > innerHeight) return;
  const copy = from.cloneNode() as HTMLElement;
  copy.removeAttribute("id");
  copy.className = "flying";
  const size = Math.min(a.width, 320);
  const x = a.left + (a.width - size) / 2;
  const y = a.top + (a.height - size) / 2;
  Object.assign(copy.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` });
  document.body.append(copy);
  const dx = b.left + b.width / 2 - (x + size / 2);
  const dy = b.top + b.height / 2 - (y + size / 2);
  copy
    .animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 130}px) scale(0.7) rotate(-14deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.06) rotate(30deg)`, opacity: 0.7 },
      ],
      { duration: 850, easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
    )
    .finished.finally(() => {
      copy.remove();
      to.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
    });
}

export function useAdd() {
  const { button } = useBag();
  return (line: Omit<Line, "count">, picture: Element | null, most?: number) => {
    addLine(line, most);
    flyToBag(picture, button.current);
  };
}

export function BagButton() {
  const { bag } = useStore();
  const { drawer, button } = useBag();
  const count = bag.reduce((n, l) => n + l.count, 0);
  return (
    <button ref={button} type="button" className="bag-button" aria-label={`Open bag, ${count} ${count === 1 ? "piece" : "pieces"}`} onClick={() => drawer.current?.showModal()}>
      Bag <span key={count}>{count}</span>
    </button>
  );
}

export function SaveButton({ id, name }: { id: string; name: string }) {
  const on = useStore().saved.includes(id);
  return (
    <button type="button" className="save" aria-pressed={on} aria-label={`Save ${name}`} onClick={() => toggleSaved(id)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4h10l4 6-9 10L3 10z" />
        <path d="M3 10h18M9 10l3 10 3-10-3-6z" fill="none" />
      </svg>
    </button>
  );
}

function BagDrawer() {
  const { drawer } = useBag();
  const lines = inBag(useStore().bag, usePieces());
  const cost = sums(lines);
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
        {lines.length === 0 ? (
          <div className="drawer-empty">
            <Mark name="crownE" />
            <p>Nothing here yet. Add a piece and it will wait for you here.</p>
            <Link href="/catalogue" className="button" onClick={close}>
              Open the catalogue
            </Link>
          </div>
        ) : (
          <>
            <ul>
              {lines.map(({ line, piece, colour, left }) => (
                <li key={`${piece.id} ${colour.id} ${line.size}`}>
                  <span className="drawer-pic" style={{ background: floorOf(piece.floor)?.wall }}>
                    <Pic img={colour.img} alt="" sizes="88px" />
                  </span>
                  <div>
                    <Link href={`/piece/${piece.id}`} onClick={close}>
                      {piece.name}
                    </Link>
                    <p>{[colour.name, line.size && `${piece.sizes?.label} ${line.size}`, piece.preorder && "Pre-order"].filter(Boolean).join(", ")}</p>
                    <div className="count">
                      <button type="button" aria-label={`One fewer ${piece.name}`} onClick={() => setCount(line, line.count - 1)}>
                        −
                      </button>
                      <span>{line.count}</span>
                      <button type="button" aria-label={`One more ${piece.name}`} disabled={line.count >= Math.min(MOST_OF_ONE, left)} onClick={() => setCount(line, line.count + 1)}>
                        +
                      </button>
                    </div>
                    {line.count > left && <p className="need">{left < 1 ? "Sold out. Take it out to go on." : `Only ${left} left.`}</p>}
                  </div>
                  <strong>{naira(piece.price * line.count)}</strong>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <Costs {...cost} />
              <Link href="/checkout" className="button gold" onClick={close}>
                Check out
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

export function Costs({ total, today, later }: { total: number; today: number; later: number }) {
  return (
    <dl className="costs">
      {later > 0 && (
        <>
          <dt>Total</dt>
          <dd>{naira(total)}</dd>
          <dt>Due when pre-orders arrive</dt>
          <dd>{naira(later)}</dd>
        </>
      )}
      <dt className="costs-now">Pay today</dt>
      <dd className="costs-now">{naira(today)}</dd>
    </dl>
  );
}
