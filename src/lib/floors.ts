export type Cut = "round" | "cushion" | "emerald" | "oval" | "pear" | "marquise" | "hexagon";

export type FloorId = "jewelry" | "shoes" | "bags" | "watches" | "fragrance" | "eyewear" | "leather";

export type Floor = {
  id: FloorId;
  level: number;
  name: string;
  gem: string;
  cut: Cut;
  line: string;
  /** Wall, deepest shade, stone colour and highlight, as hex. */
  wall: string;
  deep: string;
  stone: string;
  glow: string;
  /** Text colour that reads on the wall. */
  ink: string;
  /** Image of the piece that stands in the doorway. */
  star: string;
  shelves: { id: string; name: string }[];
};

/** Seven floors, each lit by its own stone. */
export const floors: Floor[] = [
  {
    id: "jewelry", level: 1, name: "Jewelry", gem: "Diamond", cut: "round",
    line: "Rings, chains, earrings and crowns, in gold, white gold and colour.",
    wall: "#cfdfe9", deep: "#8fa9bb", stone: "#e8f1f6", glow: "#ffffff", ink: "#1c1408", star: "tiara-diamond",
    shelves: [{ id: "rings", name: "Rings" }, { id: "necklaces", name: "Necklaces and chains" }, { id: "earrings", name: "Earrings" }, { id: "wrist", name: "Bracelets and bangles" }, { id: "regalia", name: "Tiaras, brooches and cufflinks" }],
  },
  {
    id: "shoes", level: 2, name: "Shoes", gem: "Ruby", cut: "cushion",
    line: "Gold-heeled pumps to court sneakers, for every floor you walk on.",
    wall: "#7d1029", deep: "#42060f", stone: "#c21c41", glow: "#ff9aac", ink: "#ffffff", star: "crown-pump-ruby",
    shelves: [{ id: "heels", name: "Heels" }, { id: "flats", name: "Flats and slides" }, { id: "sneakers", name: "Sneakers" }, { id: "formal", name: "Loafers and lace-ups" }, { id: "boots", name: "Boots" }],
  },
  {
    id: "bags", level: 3, name: "Bags", gem: "Emerald", cut: "emerald",
    line: "Handbags, clutches and cases, most with the crown clasp.",
    wall: "#0b4d3a", deep: "#04251b", stone: "#15936a", glow: "#93ecc6", ink: "#ffffff", star: "top-handle-emerald",
    shelves: [{ id: "handbags", name: "Handbags" }, { id: "evening", name: "Evening" }, { id: "everyday", name: "Totes and everyday" }, { id: "travel", name: "Work and travel" }],
  },
  {
    id: "watches", level: 4, name: "Watches", gem: "Sapphire", cut: "oval",
    line: "Dress, dive and chronograph, with stones where the hours fall.",
    wall: "#14316b", deep: "#08142f", stone: "#2f62d6", glow: "#a9c4ff", ink: "#ffffff", star: "dive-watch-steel",
    shelves: [{ id: "dress", name: "Dress watches" }, { id: "sport", name: "Dive and chronograph" }],
  },
  {
    id: "fragrance", level: 5, name: "Fragrance", gem: "Amethyst", cut: "pear",
    line: "Bottles cut like stones and capped with crowns.",
    wall: "#4c226b", deep: "#220c33", stone: "#9550cb", glow: "#e2bfff", ink: "#ffffff", star: "crown-cut-parfum-amethyst",
    shelves: [{ id: "parfum", name: "Crowned bottles" }, { id: "mist", name: "Mists and colognes" }],
  },
  {
    id: "eyewear", level: 6, name: "Eyewear", gem: "Topaz", cut: "marquise",
    line: "Gold wire, deep acetate and a cat-eye set with stones.",
    wall: "#975608", deep: "#552d03", stone: "#ee9f27", glow: "#fff0c2", ink: "#ffffff", star: "cat-eye-ruby",
    shelves: [{ id: "wire", name: "Gold and metal frames" }, { id: "acetate", name: "Acetate frames" }],
  },
  {
    id: "leather", level: 7, name: "Leather and hats", gem: "Onyx", cut: "hexagon",
    line: "Belts, wallets, hats and the small things that finish a look.",
    wall: "#1f180e", deep: "#0c0905", stone: "#4a3d28", glow: "#f6dc97", ink: "#ffffff", star: "fedora-ink",
    shelves: [{ id: "hats", name: "Hats and bow ties" }, { id: "small", name: "Belts, wallets and charms" }],
  },
];

export const floorOf = (id: string) => floors.find((f) => f.id === id);
