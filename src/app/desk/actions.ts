"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { addPiece, dropPiece, editPiece, hideSamples, keptOf, PIECES, showPiece, type Kept } from "@/lib/catalogue";
import { atDesk } from "@/lib/desk";
import { floorOf, type FloorId } from "@/lib/floors";
import { dropPhotos } from "@/lib/photos";
import { stored } from "@/lib/pics";
import { palette, type Left } from "@/lib/pieces";

export type Draft = Omit<Kept, "_id" | "made" | "rev" | "price"> & { price: number | null };
export type Trouble = Partial<Record<"name" | "detail" | "about" | "price" | "colours" | "sizes" | "stock" | "place", string>>;
export type Saved = { id: string } | { problem: string; trouble?: Trouble };

const text = (value: unknown, most: number) => (typeof value === "string" ? value.trim().slice(0, most) : "");
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const whole = (value: unknown, most: number) => (Number.isInteger(value) && (value as number) >= 0 && (value as number) <= most ? (value as number) : null);

/** Everything the form sends is checked again here. */
function readDraft(from: Draft): { piece: Omit<Kept, "_id" | "made" | "rev">; trouble: Trouble } {
  const trouble: Trouble = {};
  const floor = floorOf(text(from.floor, 20));
  const shelf = floor?.shelves.find((s) => s.id === from.shelf);
  if (!floor || !shelf) trouble.place = "Pick a floor and a shelf.";
  const name = text(from.name, 80);
  if (name.length < 2) trouble.name = "Give the piece a name.";
  const detail = text(from.detail, 120);
  if (!detail) trouble.detail = "Add a few words, like: 18k gold, round stone.";
  const price = whole(from.price, 10_000_000_000);
  if (!price) trouble.price = "Enter the price in naira, in whole numbers.";

  const colours = list(from.colours).slice(0, 12).flatMap((c) => {
    const { id, name: called, photos } = (c ?? {}) as Partial<Kept["colours"][number]>;
    if (typeof id !== "string" || !Object.hasOwn(palette, id)) return [];
    return [{ id, name: text(called, 40) || palette[id][0], photos: list(photos).filter((p): p is string => typeof p === "string" && stored(p)).slice(0, 8) }];
  });
  if (!colours.length || colours.some((c) => !c.photos.length)) trouble.colours = "Add at least one photo for each colour.";
  else if (new Set(colours.map((c) => c.id)).size < colours.length) trouble.colours = "Two of your colours are the same. Pick a different colour for one, and call it what you like.";

  const options = [...new Set(list(from.sizes?.options).map((s) => text(s, 20)).filter(Boolean))].slice(0, 40);
  const sizes = from.sizes ? { label: text(from.sizes.label, 30) || "Size", options } : null;
  if (sizes && !options.length) trouble.sizes = "List the sizes with a comma between them, or pick No sizes.";

  const preorder = from.preorder === true;
  const sent = list(from.stock) as Partial<Left>[];
  const stock = preorder
    ? []
    : colours.flatMap((c) =>
        (sizes ? options : [null]).map((size) => ({ colour: c.id, size, count: whole(sent.find((s) => s?.colour === c.id && s.size === size)?.count ?? 0, 100_000) ?? -1 })),
      );
  if (stock.some((s) => s.count < 0)) trouble.stock = "Use whole numbers for how many you have.";

  const who = from.for === "women" || from.for === "men" ? from.for : "everyone";
  return { trouble, piece: { floor: floor?.id ?? "jewelry", shelf: shelf?.id ?? "", name, detail, about: text(from.about, 2000), for: who, price: price ?? 0, preorder, colours, sizes, stock, shown: from.shown === true } };
}

const photosOf = (piece: Pick<Kept, "colours">) => piece.colours.flatMap((c) => c.photos);

/** Adds a piece, or changes the one named by `id`. `seen` is the stock the form opened with. */
export async function savePiece(id: string | null, draft: Draft, seen: Left[]): Promise<Saved> {
  if (!(await atDesk())) return { problem: "The desk has locked itself. Open the order desk in another tab, enter the passcode, then press save again." };
  const { piece, trouble } = readDraft(draft ?? ({} as Draft));
  if (Object.keys(trouble).length) return { problem: "Check the parts marked in red.", trouble };
  try {
    if (id === null) {
      const made = await addPiece(piece);
      updateTag(PIECES);
      return { id: made };
    }
    const before = await editPiece(text(id, 80), piece, list(seen) as Left[]);
    if (!before) return { problem: "This piece was deleted in another window." };
    updateTag(PIECES);
    const now = new Set(photosOf(piece));
    await dropPhotos(photosOf(before).filter((p) => !now.has(p)));
    return { id: before._id };
  } catch (e) {
    console.error("Piece not saved", e);
    return { problem: "It could not be saved just now. Everything is still here, so try again in a moment." };
  }
}

export async function deletePiece(id: string) {
  if (!(await atDesk())) redirect("/desk");
  const gone = await dropPiece(text(id, 80));
  updateTag(PIECES);
  if (gone) await dropPhotos(photosOf(gone));
  redirect("/desk/pieces");
}
export async function setShown(id: string, shown: boolean) {
  if (!(await atDesk())) redirect("/desk");
  const piece = await keptOf(text(id, 80));
  if (piece) await showPiece(piece._id, shown === true);
  updateTag(PIECES);
}
export async function setSamples(floor: FloorId, hide: boolean) {
  if (!(await atDesk())) redirect("/desk");
  if (floorOf(floor)) await hideSamples(floor, hide === true);
  updateTag(PIECES);
}
