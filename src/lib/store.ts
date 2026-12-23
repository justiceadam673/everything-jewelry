"use client";

import { useSyncExternalStore } from "react";
import { MOST_OF_ONE } from "./terms";

export type Line = { piece: string; colour: string; size: string | null; count: number };
/** An order placed from this browser. Once it is paid, its pieces have left the bag. */
export type Mine = { code: string; key: string; paid: boolean };
type State = { bag: Line[]; saved: string[]; orders: Mine[] };

const KEY = "everything-jewelry";
const empty: State = { bag: [], saved: [], orders: [] };
let state: State = empty;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    state = raw && Array.isArray(raw.bag) && Array.isArray(raw.saved) ? { ...raw, orders: Array.isArray(raw.orders) ? raw.orders : [] } : empty;
  } catch {
    state = empty; // storage is blocked or holds something else
  }
}
function set(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {} // the bag still works until the page closes
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  const other = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    load();
    listener();
  };
  listeners.add(listener);
  addEventListener("storage", other);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", other);
  };
}
const read = () => {
  if (!loaded) load();
  return state;
};

/** Bag and saved pieces, kept in this browser. */
export const useStore = () => useSyncExternalStore(subscribe, read, () => empty);

const same = (a: Line, b: Omit<Line, "count">) => a.piece === b.piece && a.colour === b.colour && a.size === b.size;

/** `most` is how many there are to sell. */
export function addLine(line: Omit<Line, "count">, most = MOST_OF_ONE) {
  const { bag, ...rest } = read();
  set({ ...rest, bag: bag.some((l) => same(l, line)) ? bag.map((l) => (same(l, line) ? { ...l, count: Math.min(l.count + 1, MOST_OF_ONE, most) } : l)) : [...bag, { ...line, count: 1 }] });
}
export function setCount(line: Line, count: number) {
  const { bag, ...rest } = read();
  set({ ...rest, bag: count < 1 ? bag.filter((l) => !same(l, line)) : bag.map((l) => (same(l, line) ? { ...l, count: Math.min(count, MOST_OF_ONE) } : l)) });
}
export function toggleSaved(id: string) {
  const { saved, ...rest } = read();
  set({ ...rest, saved: saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id] });
}
export function rememberOrder(code: string, key: string) {
  const { orders, ...rest } = read();
  if (!orders.some((o) => o.code === code)) set({ ...rest, orders: [{ code, key, paid: false }, ...orders] });
}
/** Takes the paid pieces out of the bag, once, and only in the browser that placed the order. */
export function orderPaid(code: string, key: string, lines: Line[]) {
  const { bag, orders, ...rest } = read();
  const mine = orders.find((o) => o.code === code);
  if (mine?.paid) return;
  set({
    ...rest,
    orders: [{ code, key, paid: true }, ...orders.filter((o) => o !== mine)],
    bag: mine ? bag.flatMap((l) => {
      const count = l.count - (lines.find((x) => same(x, l))?.count ?? 0);
      return count > 0 ? [{ ...l, count }] : [];
    }) : bag,
  });
}
