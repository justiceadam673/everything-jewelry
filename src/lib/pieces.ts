import { floors, type FloorId } from "./floors";

export type Colour = { id: string; name: string; hex: string; /** File name in public/pieces, without the ending. */ img: string };
export type Wearer = "women" | "men" | "everyone";
export type Piece = {
  id: string;
  floor: FloorId;
  shelf: string;
  name: string;
  detail: string;
  for: Wearer;
  /** Whole naira. Sample values until the real catalogue is loaded. */
  price: number;
  preorder?: boolean;
  colours: Colour[];
  sizes?: { label: string; options: string[] };
  /** Hangs in the air instead of standing on the shelf. */
  hangs?: boolean;
  /** Has a full turn in public/spin. */
  spins?: boolean;
};

const palette: Record<string, [name: string, hex: string]> = {
  gold: ["Gold", "#dda840"], silver: ["White gold", "#dfe3e8"], rose: ["Rose gold", "#e2a08a"], twotone: ["Two-tone", "linear-gradient(90deg,#dda840 50%,#dfe3e8 50%)"],
  ruby: ["Ruby", "#8d1230"], emerald: ["Emerald", "#0c5a43"], sapphire: ["Sapphire", "#153a80"], pink: ["Pink stone", "#ef8fae"], diamond: ["Diamond", "#e6f0f6"], pearl: ["Pearl", "#f7ecdf"], amethyst: ["Amethyst", "#7a3aa0"],
  ink: ["Ink", "#17120a"], oxblood: ["Oxblood", "#5c1420"], nude: ["Nude", "#cf9f78"], white: ["White", "#f6f3ec"], cream: ["Cream", "#efe4d0"], blush: ["Blush", "#e3aaa6"],
  chestnut: ["Chestnut", "#6b3a1a"], tan: ["Tan", "#a9682e"], camel: ["Camel", "#b07a42"], espresso: ["Espresso", "#2a160a"], steel: ["Steel and blue", "#153a80"], black: ["Black", "#17120a"],
  honey: ["Honey", "#b5651d"], brown: ["Brown", "#6b3a1a"], amber: ["Amber", "#dda840"], blue: ["Ice blue", "#3f8fd0"],
};
const eu = (from: number, to: number) => ({ label: "EU size", options: Array.from({ length: to - from + 1 }, (_, i) => String(from + i)) });
const her = eu(36, 42);
const his = eu(40, 46);
const both = eu(36, 46);
const ring = { label: "Ring size", options: ["J", "L", "N", "P", "R", "T", "V"] };
const waist = { label: "Waist, inches", options: ["30", "32", "34", "36", "38", "40", "42"] };

type Extra = Partial<Pick<Piece, "preorder" | "sizes" | "hangs" | "spins">> & { img?: string };
function piece(floor: FloorId, shelf: string, id: string, name: string, detail: string, wearer: Wearer, price: number, colours: string, extra: Extra = {}): Piece {
  const { img, ...rest } = extra;
  return {
    id, floor, shelf, name, detail, for: wearer, price, ...rest,
    colours: colours.split(" ").map((c) => ({ id: c, name: palette[c][0], hex: palette[c][1], img: img ?? `${id}-${c}` })),
  };
}

export const pieces: Piece[] = [
  // 1 Jewelry
  piece("jewelry", "rings", "solitaire", "Solitaire ring", "Round stone, six claws", "women", 1850000, "gold", { img: "solitaire", sizes: ring }),
  piece("jewelry", "rings", "trilogy-ring", "Trilogy ring", "Emerald-cut centre, a diamond at each side", "women", 2650000, "emerald ruby", { sizes: ring }),
  piece("jewelry", "rings", "halo-ring", "Oval halo ring", "Oval stone in a full halo, stones down the band", "women", 2900000, "sapphire pink", { sizes: ring, preorder: true }),
  piece("jewelry", "rings", "eternity-band", "Eternity band", "Stones all the way round", "women", 1720000, "rose gold", { sizes: ring }),
  piece("jewelry", "rings", "signet", "Signet ring", "Oval face, stone border", "men", 1150000, "gold", { img: "signet", sizes: ring, preorder: true }),
  piece("jewelry", "rings", "band", "Two-tone band", "Channel-set, gold edges", "men", 890000, "twotone", { img: "band", sizes: ring }),
  piece("jewelry", "necklaces", "heart-pendant", "Heart pendant", "Heart-cut stone edged in diamonds", "women", 1480000, "ruby sapphire", { hangs: true }),
  piece("jewelry", "necklaces", "pearl-strand", "Pearl strand", "Graduated pearls, stone-set clasp and drop", "women", 1360000, "pearl"),
  piece("jewelry", "necklaces", "pendant", "Halo pendant", "Centre stone in a full halo", "women", 980000, "gold", { img: "pendant", hangs: true }),
  piece("jewelry", "necklaces", "chain", "Curb link chain", "Heavy links, high polish", "men", 3900000, "gold", { img: "chain" }),
  piece("jewelry", "necklaces", "rope-chain", "Rope chain", "Three strands, twisted tight", "men", 3400000, "gold silver"),
  piece("jewelry", "earrings", "halo-studs", "Halo studs", "Round stone, ring of diamonds", "women", 1180000, "ruby emerald"),
  piece("jewelry", "earrings", "earrings", "Pear drop earrings", "Four stones on each drop", "women", 1320000, "gold", { img: "earrings", hangs: true }),
  piece("jewelry", "earrings", "pearl-drops", "Pearl drops", "Two stones above each pearl", "women", 860000, "pearl", { hangs: true }),
  piece("jewelry", "earrings", "hoops", "Diamond hoops", "Stones along the front edge", "women", 1240000, "gold", { img: "hoops" }),
  piece("jewelry", "wrist", "tennis", "Tennis bracelet", "Forty-four matched stones", "women", 3200000, "silver", { img: "tennis", preorder: true }),
  piece("jewelry", "wrist", "bangle", "Two-tone bangle", "Stone row between gold rails", "women", 2100000, "twotone", { img: "bangle" }),
  piece("jewelry", "wrist", "cuban", "Curb link bracelet", "Matches the curb link chain", "men", 2400000, "gold", { img: "cuban" }),
  piece("jewelry", "regalia", "tiara", "Eleven-point tiara", "A stone on every point", "women", 6800000, "diamond", { preorder: true, spins: true }),
  piece("jewelry", "regalia", "crown-brooch", "Crown brooch", "Our crown, outlined in diamonds", "everyone", 1640000, "sapphire emerald", { hangs: true }),
  piece("jewelry", "regalia", "cufflinks", "Halo cufflinks", "Centre stone, ringed face", "men", 760000, "gold", { img: "cufflinks" }),
  // 2 Shoes
  piece("shoes", "heels", "crown-pump", "Crown pump", "Patent, gold heel, stone on the toe", "women", 285000, "ruby ink emerald", { sizes: her, spins: true }),
  piece("shoes", "heels", "court-pump", "Court pump", "Patent, pointed toe, gold heel", "women", 215000, "nude white", { sizes: her }),
  piece("shoes", "heels", "strap-sandal", "Stone strap sandal", "Metallic straps, one set with stones", "women", 320000, "gold silver", { sizes: her, preorder: true }),
  piece("shoes", "heels", "block-heel", "Buckle block heel", "Suede, gold buckle, gold-tipped heel", "women", 198000, "cream ruby sapphire", { sizes: her }),
  piece("shoes", "flats", "ballet-flat", "Cap-toe ballet flat", "Black cap and a small bow", "women", 128000, "blush cream", { sizes: her }),
  piece("shoes", "flats", "house-slide", "House slide", "Wide strap, double gold ring", "everyone", 96000, "emerald ink ruby", { sizes: both }),
  piece("shoes", "sneakers", "court-sneaker", "Court sneaker", "Low, gold line round the sole", "everyone", 164000, "gold emerald ink", { sizes: both }),
  piece("shoes", "sneakers", "high-top", "High-top sneaker", "Padded collar, contrast side stripe", "men", 192000, "ink ruby", { sizes: his, preorder: true }),
  piece("shoes", "formal", "bit-loafer", "Gold bit loafer", "Polished, gold bar across the front", "men", 246000, "ink oxblood emerald", { sizes: his }),
  piece("shoes", "formal", "oxford", "Cap-toe Oxford", "Four eyelets, twin seams at the toe", "men", 268000, "chestnut ink", { sizes: his }),
  piece("shoes", "boots", "ankle-boot", "Gold heel ankle boot", "Pointed toe, gold side zip", "women", 342000, "ink oxblood", { sizes: her }),
  piece("shoes", "boots", "chelsea-boot", "Suede Chelsea boot", "Elastic side, pull tab", "men", 274000, "tan ink", { sizes: his }),
  // 3 Bags
  piece("bags", "handbags", "top-handle", "Crown top-handle", "Structured, single handle, crown clasp", "women", 485000, "emerald ink ruby cream", { spins: true }),
  piece("bags", "handbags", "quilted-chain", "Quilted chain bag", "Diamond quilting, double chain", "women", 540000, "ink cream ruby", { preorder: true }),
  piece("bags", "handbags", "bucket-bag", "Drawstring bucket", "Gold rings, tassel ties", "women", 318000, "ruby sapphire tan"),
  piece("bags", "evening", "jewel-clutch", "Jewel clutch", "Front covered in stones, wrist chain", "women", 690000, "gold silver emerald"),
  piece("bags", "evening", "camera-bag", "Camera bag", "Zip top, long strap, gold outline", "women", 264000, "sapphire ink blush"),
  piece("bags", "everyday", "day-tote", "Day tote", "Open top, contrast handles", "women", 356000, "tan ink"),
  piece("bags", "everyday", "backpack", "Crown backpack", "Front pocket, gold zips", "everyone", 298000, "ink emerald"),
  piece("bags", "travel", "weekender", "Weekender", "Barrel shape, wrap-round straps", "men", 520000, "chestnut ink", { preorder: true }),
  piece("bags", "travel", "briefcase", "Two-buckle briefcase", "Full flap, gold buckles", "men", 465000, "espresso ink"),
  // 4 Watches
  piece("watches", "dress", "dress-watch", "Four-stone dress watch", "Stones at the quarters, leather strap", "everyone", 1850000, "chestnut ink"),
  piece("watches", "dress", "square-watch", "Square pavé watch", "Stone bezel, woven bracelet", "women", 3650000, "gold rose", { spins: true }),
  piece("watches", "dress", "watch", "Black dial watch", "Stone-set bezel, two-tone links", "men", 4600000, "twotone", { img: "watch", preorder: true }),
  piece("watches", "sport", "dive-watch", "Dive watch", "Sixty-minute bezel, link bracelet", "men", 2750000, "steel gold"),
  piece("watches", "sport", "chronograph", "Three-dial chronograph", "Gold sub-dials, twin pushers", "men", 3200000, "emerald ink", { preorder: true }),
  // 5 Fragrance
  piece("fragrance", "parfum", "crown-cut-parfum", "Crown Cut", "Emerald-cut bottle, crown cap", "everyone", 185000, "amethyst emerald", { spins: true }),
  piece("fragrance", "parfum", "rose-orb", "Rose Orb", "Round bottle held in gold claws", "women", 168000, "blush"),
  piece("fragrance", "parfum", "ruby-flacon", "Ruby Flacon", "Curved bottle, faceted stopper", "women", 210000, "ruby", { preorder: true }),
  piece("fragrance", "mist", "diamond-mist", "Diamond Mist", "A bottle shaped like the stone", "women", 142000, "blue pink"),
  piece("fragrance", "mist", "amber-column", "Amber Column", "Twelve-sided bottle, black cap", "men", 134000, "amber"),
  piece("fragrance", "mist", "night-bar", "Night Bar", "Black bottle, gold plate", "men", 152000, "ink"),
  // 6 Eyewear
  piece("eyewear", "wire", "round-frame", "Round wire frame", "Fine metal, round lenses", "everyone", 118000, "gold silver"),
  piece("eyewear", "wire", "aviator", "Aviator", "Double bridge, tinted lenses", "everyone", 132000, "gold black"),
  piece("eyewear", "acetate", "cat-eye", "Jewelled cat-eye", "Stones along the brow", "women", 176000, "ruby ink", { spins: true }),
  piece("eyewear", "acetate", "square-frame", "Square frame", "Thick acetate, gold hinges", "men", 124000, "ink honey"),
  piece("eyewear", "acetate", "grand-frame", "Grand frame", "Oversized and soft-cornered", "women", 138000, "brown cream", { preorder: true }),
  // 7 Leather and hats
  piece("leather", "hats", "fedora", "Pinned fedora", "Felt, contrast band, crown pin", "everyone", 112000, "ink camel", { spins: true }),
  piece("leather", "hats", "crown-cap", "Crown cap", "Curved peak, gold crown", "everyone", 68000, "emerald ink"),
  piece("leather", "hats", "bow-tie", "Crown bow tie", "Velvet, crown at the knot", "men", 54000, "ink ruby"),
  piece("leather", "small", "crown-belt", "Crown buckle belt", "Square buckle with the crown inside", "men", 126000, "chestnut ink", { sizes: waist }),
  piece("leather", "small", "long-wallet", "Long wallet", "Full flap, crown stud", "women", 98000, "ink ruby"),
  piece("leather", "small", "card-holder", "Card holder", "Stepped slots, crown stud", "men", 62000, "ink emerald"),
  piece("leather", "small", "crown-charm", "Crown key charm", "Gold ring, crown and stone", "everyone", 48000, "ruby", { hangs: true }),
];

const byId = new Map(pieces.map((p) => [p.id, p]));
export const pieceOf = (id: string) => byId.get(id);
export const onFloor = (id: FloorId) => pieces.filter((p) => p.floor === id);
export const wears = (p: Piece, who: string | null) => !who || p.for === who || p.for === "everyone";
export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

/** One piece from each shelf in turn, so a mixed shelf never repeats itself. */
export function mixed(count: number, keep: (p: Piece) => boolean = () => true) {
  const lines = floors.map((f) => onFloor(f.id).filter(keep));
  const out: Piece[] = [];
  for (let i = 0; out.length < count && lines.some((l) => i < l.length); i++) for (const l of lines) if (l[i] && out.length < count) out.push(l[i]);
  return out;
}
