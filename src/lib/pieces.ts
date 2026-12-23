import { floors, type FloorId } from "./floors";

export type Colour = {
  id: string;
  name: string;
  hex: string;
  /** Main picture, in either form that lib/pics.ts understands. */
  img: string;
  /** Further photos of the piece in this colour. */
  more?: string[];
};
/** How many are left of one colour in one size. */
export type Left = { colour: string; size: string | null; count: number };
export type Wearer = "women" | "men" | "everyone";
export type Piece = {
  id: string;
  floor: FloorId;
  shelf: string;
  name: string;
  detail: string;
  for: Wearer;
  /** A longer description, shown on the piece's own page. */
  about?: string;
  /** Whole naira. */
  price: number;
  preorder?: boolean;
  colours: Colour[];
  sizes?: { label: string; options: string[] };
  /** Hangs in the air instead of standing on the shelf. */
  hangs?: boolean;
  /** Has a full turn in public/spin. */
  spins?: boolean;
  /** Made up to fill the shelves. Never sold for real money. */
  sample?: boolean;
  /** Stock counts. Samples and pre-orders have none, so they never run out. */
  left?: Left[];
};

/** The colours a piece can come in. The ids are what the catalogue filter groups by. */
export const palette: Record<string, [name: string, hex: string]> = {
  gold: ["Gold", "#dda840"], silver: ["White gold", "#dfe3e8"], rose: ["Rose gold", "#e2a08a"], twotone: ["Two-tone", "linear-gradient(90deg,#dda840 50%,#dfe3e8 50%)"],
  ruby: ["Ruby", "#8d1230"], emerald: ["Emerald", "#0c5a43"], sapphire: ["Sapphire", "#153a80"], pink: ["Pink stone", "#ef8fae"], diamond: ["Diamond", "#e6f0f6"], pearl: ["Pearl", "#f7ecdf"], amethyst: ["Amethyst", "#7a3aa0"],
  ink: ["Ink", "#17120a"], oxblood: ["Oxblood", "#5c1420"], nude: ["Nude", "#cf9f78"], white: ["White", "#f6f3ec"], cream: ["Cream", "#efe4d0"], blush: ["Blush", "#e3aaa6"],
  chestnut: ["Chestnut", "#6b3a1a"], tan: ["Tan", "#a9682e"], camel: ["Camel", "#b07a42"], espresso: ["Espresso", "#2a160a"], steel: ["Steel and blue", "#153a80"], black: ["Black", "#17120a"],
  honey: ["Honey", "#b5651d"], brown: ["Brown", "#6b3a1a"], amber: ["Amber", "#dda840"], blue: ["Ice blue", "#3f8fd0"], grey: ["Grey", "#8b9096"],
  many: ["Many colours", "conic-gradient(#dda840,#8d1230,#7a3aa0,#153a80,#0c5a43,#dda840)"],
};

export const pieceIn = (pieces: Piece[], id: string) => pieces.find((p) => p.id === id);
export const onFloor = (pieces: Piece[], id: FloorId) => pieces.filter((p) => p.floor === id);
export const wears = (p: Piece, who: string | null) => !who || p.for === who || p.for === "everyone";
export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

/** How many can still be bought. With no size given, it counts every size. */
export function leftOf(piece: Piece, colour: string, size?: string | null) {
  if (!piece.left) return Infinity;
  return piece.left.reduce((n, l) => n + (l.colour === colour && (size == null || l.size === size) ? l.count : 0), 0);
}
export const soldOut = (piece: Piece) => piece.colours.every((c) => leftOf(piece, c.id) < 1);

/** One piece from each floor in turn, so a mixed shelf never repeats itself. */
export function mixed(pieces: Piece[], count: number, keep: (p: Piece) => boolean = () => true) {
  const lines = floors.map((f) => onFloor(pieces, f.id).filter(keep));
  const out: Piece[] = [];
  for (let i = 0; out.length < count && lines.some((l) => i < l.length); i++) for (const l of lines) if (l[i] && out.length < count) out.push(l[i]);
  return out;
}
