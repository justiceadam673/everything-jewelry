export type Piece = {
  id: string;
  name: string;
  detail: string;
  for: "women" | "men";
  /** Whole naira. Sample values until the real catalogue is loaded. */
  price: number;
  preorder?: boolean;
};

export const pieces: Piece[] = [
  { id: "solitaire", name: "Solitaire ring", detail: "Round stone, six claws", for: "women", price: 1850000 },
  { id: "watch", name: "Black dial watch", detail: "Stone-set bezel, two-tone links", for: "men", price: 4600000, preorder: true },
  { id: "earrings", name: "Pear drop earrings", detail: "Four stones on each drop", for: "women", price: 1320000 },
  { id: "chain", name: "Curb link chain", detail: "Heavy links, high polish", for: "men", price: 3900000 },
  { id: "pendant", name: "Halo pendant", detail: "Centre stone in a full halo", for: "women", price: 980000 },
  { id: "signet", name: "Signet ring", detail: "Oval face, stone border", for: "men", price: 1150000, preorder: true },
  { id: "hoops", name: "Diamond hoops", detail: "Stones along the front edge", for: "women", price: 1240000 },
  { id: "cuban", name: "Curb link bracelet", detail: "Matches the curb link chain", for: "men", price: 2400000 },
  { id: "tennis", name: "Tennis bracelet", detail: "Forty-four matched stones", for: "women", price: 3200000, preorder: true },
  { id: "cufflinks", name: "Halo cufflinks", detail: "Centre stone, ringed face", for: "men", price: 760000 },
  { id: "bangle", name: "Two-tone bangle", detail: "Stone row between gold rails", for: "women", price: 2100000 },
  { id: "band", name: "Two-tone band", detail: "Channel-set, gold edges", for: "men", price: 890000 },
];

export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
