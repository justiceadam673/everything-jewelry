import { floorOf } from "./floors";
import type { Colour, Piece } from "./pieces";

export type Hit = { piece: Piece; colour: Colour };

const words = (p: Piece) => {
  const floor = floorOf(p.floor)!;
  const shelf = floor.shelves.find((s) => s.id === p.shelf)?.name;
  return `${p.name} ${p.detail} ${p.about ?? ""} ${floor.name} ${shelf} ${p.for} ${p.preorder ? "pre-order preorder" : ""}`.toLowerCase();
};

/** Pieces matching every word, each in the colour that was asked for. */
export function find(text: string, from: Piece[]): Hit[] {
  const asked = text.toLowerCase().split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));
  return from.flatMap((piece) => {
    const about = words(piece);
    let colour = piece.colours[0];
    for (const w of asked) {
      const match = piece.colours.find((c) => c.name.toLowerCase().includes(w));
      if (match) colour = match;
      else if (!about.includes(w)) return [];
    }
    return [{ piece, colour }];
  });
}

/** Colour families for the catalogue filter, each with the colours it covers. */
export const families = [
  { id: "gold", name: "Gold", hex: "#dda840", has: ["gold", "twotone", "amber", "rose"] },
  { id: "white-gold", name: "White gold and steel", hex: "#dfe3e8", has: ["silver", "twotone", "diamond", "steel", "grey"] },
  { id: "red", name: "Red", hex: "#8d1230", has: ["ruby", "oxblood"] },
  { id: "green", name: "Green", hex: "#0c5a43", has: ["emerald"] },
  { id: "blue", name: "Blue", hex: "#153a80", has: ["sapphire", "steel", "blue"] },
  { id: "purple", name: "Purple", hex: "#7a3aa0", has: ["amethyst"] },
  { id: "pink", name: "Pink", hex: "#e3aaa6", has: ["pink", "blush", "rose"] },
  { id: "black", name: "Black", hex: "#17120a", has: ["ink", "black"] },
  { id: "brown", name: "Brown", hex: "#6b3a1a", has: ["chestnut", "tan", "camel", "espresso", "honey", "brown", "nude"] },
  { id: "white", name: "White and cream", hex: "#f6f3ec", has: ["white", "cream", "pearl"] },
];
