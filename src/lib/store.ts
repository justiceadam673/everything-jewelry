"use client";

import { useSyncExternalStore } from "react";

export type Line = { piece: string; colour: string; size: string | null; count: number };
type State = { bag: Line[]; saved: string[] };

const KEY = "everything-jewelry";
const empty: State = { bag: [], saved: [] };
let state: State = empty;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    state = raw && Array.isArray(raw.bag) && Array.isArray(raw.saved) ? raw : empty;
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

export function addLine(line: Omit<Line, "count">) {
  const { bag, saved } = read();
  set({ saved, bag: bag.some((l) => same(l, line)) ? bag.map((l) => (same(l, line) ? { ...l, count: l.count + 1 } : l)) : [...bag, { ...line, count: 1 }] });
}
export function setCount(line: Line, count: number) {
  const { bag, saved } = read();
  set({ saved, bag: count < 1 ? bag.filter((l) => !same(l, line)) : bag.map((l) => (same(l, line) ? { ...l, count } : l)) });
}
export function toggleSaved(id: string) {
  const { bag, saved } = read();
  set({ bag, saved: saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id] });
}
