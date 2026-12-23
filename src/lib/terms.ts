import { leftOf, pieceIn, type Piece } from "./pieces";
import type { Line } from "./store";

/** Share of a pre-order piece paid up front, in percent. The rest is due when it arrives. */
export const DEPOSIT = 30;
export const MOST_OF_ONE = 10;

export const depositOf = (price: number) => Math.round((price * DEPOSIT) / 100);

/** What a bag costs in whole naira: all of it, the part paid today, and the part paid when pre-orders arrive. */
export function sums(lines: { price: number; count: number; preorder?: boolean }[]) {
  const total = lines.reduce((n, l) => n + l.price * l.count, 0);
  const today = lines.reduce((n, l) => n + (l.preorder ? depositOf(l.price) : l.price) * l.count, 0);
  return { total, today, later: total - today };
}

/** Bag lines joined to the catalogue. Lines for pieces that are gone drop out. */
export const inBag = (bag: Line[], pieces: Piece[]) =>
  bag.flatMap((line) => {
    const piece = pieceIn(pieces, line.piece);
    const colour = piece?.colours.find((c) => c.id === line.colour);
    return piece && colour ? [{ line, piece, colour, price: piece.price, count: line.count, preorder: piece.preorder, left: leftOf(piece, colour.id, line.size) }] : [];
  });

export const states =
  "Abia,Adamawa,Akwa Ibom,Anambra,Bauchi,Bayelsa,Benue,Borno,Cross River,Delta,Ebonyi,Edo,Ekiti,Enugu,FCT Abuja,Gombe,Imo,Jigawa,Kaduna,Kano,Katsina,Kebbi,Kogi,Kwara,Lagos,Nasarawa,Niger,Ogun,Ondo,Osun,Oyo,Plateau,Rivers,Sokoto,Taraba,Yobe,Zamfara".split(",");

/** The steps an order passes through. Pieces in stock and pre-orders travel separately. */
export const tracks = {
  stock: ["Order placed", "Packed", "On its way", "Delivered"],
  preorder: ["Reserved", "Made", "Shipped", "Cleared", "Arrived", "Delivered"],
} as const;
export type Track = keyof typeof tracks;
/** The pre-order step that opens the balance. */
export const ARRIVED = tracks.preorder.indexOf("Arrived");
