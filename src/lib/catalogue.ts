import "server-only";
import { unstable_cache } from "next/cache";
import { MongoServerError } from "mongodb";
import { db } from "./db";
import type { FloorId } from "./floors";
import { payMode } from "./mode";
import { palette, type Left, type Piece, type Wearer } from "./pieces";
import { samples } from "./samples";

/** A piece as the shop keeps it. */
export type Kept = {
  /** Also its address in the store, so it never changes. */
  _id: string;
  floor: FloorId;
  shelf: string;
  name: string;
  detail: string;
  about: string;
  for: Wearer;
  price: number;
  preorder: boolean;
  /** Each id is a colour in the palette. The first photo is the main one. */
  colours: { id: string; name: string; photos: string[] }[];
  sizes: { label: string; options: string[] } | null;
  stock: Left[];
  /** Out in the store, or kept back. */
  shown: boolean;
  made: Date;
  /** Goes up with every change, so a sale and an edit never overwrite each other. */
  rev: number;
};
type Setting = { _id: "samples"; hidden: FloorId[] };

/** Marks everything that shows pieces, for revalidateTag and updateTag. */
export const PIECES = "pieces";

const kept = async () => (await db()).collection<Kept>("pieces");
const settings = async () => (await db()).collection<Setting>("settings");

export const allKept = async () => (await kept()).find().sort({ made: -1 }).toArray();
export const keptOf = async (id: string) => (await kept()).findOne({ _id: id });
export const hiddenFloors = async () => (await (await settings()).findOne({ _id: "samples" }))?.hidden ?? [];

const toPiece = (k: Kept): Piece => ({
  id: k._id, floor: k.floor, shelf: k.shelf, name: k.name, detail: k.detail, for: k.for, price: k.price,
  ...(k.about && { about: k.about }),
  ...(k.preorder ? { preorder: true } : { left: k.stock }),
  ...(k.sizes && { sizes: k.sizes }),
  colours: k.colours.map((c) => ({ id: c.id, name: c.name, hex: palette[c.id][1], img: c.photos[0], ...(c.photos.length > 1 && { more: c.photos.slice(1) }) })),
});

type Read = { own: Piece[]; hidden: FloorId[] };
async function read(): Promise<Read> {
  const [own, hidden] = await Promise.all([allKept(), hiddenFloors()]);
  return { own: own.filter((k) => k.shown).map(toPiece), hidden };
}
// The time limit catches stock that changed where nothing could clear the cache, such as a payment confirmed while a page was drawn.
const readKept = unstable_cache(read, ["catalogue-1"], { tags: [PIECES], revalidate: 300 });

/** The shop's own pieces, then the samples on floors that still show them. Samples are gone once real money is taken. */
const join = ({ own, hidden }: Read) => (payMode() === "live" ? own : [...own, ...samples.filter((s) => !hidden.includes(s.floor))]);

/** What the store shows. */
export const catalogue = async () => (process.env.MONGODB_URI ? join(await readKept()) : samples);
/** The same, straight from the database. For taking orders. */
export const catalogueNow = async () => (process.env.MONGODB_URI ? join(await read()) : samples);

export async function hideSamples(floor: FloorId, hide: boolean) {
  await (await settings()).updateOne({ _id: "samples" }, hide ? { $addToSet: { hidden: floor } } : { $pull: { hidden: floor } }, { upsert: true });
}

const taken = new Set(samples.map((s) => s.id));
/** Keeps a new piece under an address made from its name. */
export async function addPiece(piece: Omit<Kept, "_id" | "made" | "rev">) {
  const all = await kept();
  const base = piece.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "piece";
  for (let n = 1; ; n++) {
    const _id = n === 1 ? base : `${base}-${n}`;
    if (taken.has(_id)) continue;
    try {
      await all.insertOne({ ...piece, _id, made: new Date(), rev: 1 });
      return _id;
    } catch (e) {
      if (!(e instanceof MongoServerError && e.code === 11000)) throw e;
    }
  }
}

const sameSpot = (a: Omit<Left, "count">, b: Omit<Left, "count">) => a.colour === b.colour && a.size === b.size;

/** Reads a piece, changes it and writes it back, starting again if something else changed it in between. */
async function change(id: string, how: (now: Kept) => Partial<Kept>) {
  const all = await kept();
  for (let tries = 0; tries < 8; tries++) {
    const now = await all.findOne({ _id: id });
    if (!now) return null;
    const { modifiedCount } = await all.updateOne({ _id: id, rev: now.rev }, { $set: { ...how(now), rev: now.rev + 1 } });
    if (modifiedCount) return now;
  }
  throw new Error(`${id} kept changing`);
}

/**
 * Saves an edit and returns the piece as it was before, or null if it is gone.
 * Stock moves by the difference from what the desk saw, so pieces sold while the form was open stay sold.
 */
export const editPiece = (id: string, piece: Omit<Kept, "_id" | "made" | "rev">, seen: Left[]) =>
  change(id, (now) => ({
    ...piece,
    stock: piece.stock.map((s) => {
      const count = (from: Left[]) => from.find((x) => sameSpot(x, s))?.count ?? 0;
      return { ...s, count: Math.max(0, count(now.stock) + s.count - count(seen)) };
    }),
  }));
export const showPiece = (id: string, shown: boolean) => change(id, () => ({ shown }));
export const dropPiece = async (id: string) => (await kept()).findOneAndDelete({ _id: id });

/** Takes paid pieces out of stock. Returns the ones there were not enough of. */
export async function takeStock(lines: { piece: string; name: string; colour: string; size: string | null; count: number; preorder: boolean }[]) {
  const short: string[] = [];
  for (const line of lines) {
    if (line.preorder) continue;
    let missing = 0;
    await change(line.piece, (now) => ({
      stock: now.stock.map((s) => {
        if (!sameSpot(s, line)) return s;
        missing = Math.max(0, line.count - s.count);
        return { ...s, count: s.count - line.count + missing };
      }),
    }));
    if (missing) short.push(`${missing} × ${line.name}${line.size ? `, ${line.size}` : ""}`);
  }
  return short;
}
