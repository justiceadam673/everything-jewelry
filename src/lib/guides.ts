import type { FloorId } from "./floors";

/** General buying advice for each floor. Nothing here describes a particular piece. */
export const guides: Record<FloorId, [question: string, answer: string][]> = {
  jewelry: [
    ["How do I find my ring size?", "Measure round the inside of a ring that already fits. Our letters are UK sizes: J is about 49 mm, L 51 mm, N 54 mm, P 56 mm, R 59 mm, T 61 mm and V 64 mm. Between two sizes, take the larger."],
    ["What do 9ct, 14ct and 18ct gold mean?", "They say how much of the metal is pure gold: 37.5% in 9ct, 58.5% in 14ct and 75% in 18ct. More gold gives a richer colour, and less gold makes a harder metal."],
    ["How do I keep jewelry bright?", "Put it on after perfume and lotion, and take it off to swim or clean. Wipe it with a soft cloth and store each piece apart, because stones can scratch metal."],
  ],
  shoes: [
    ["How do I find my EU shoe size?", "Stand on paper, mark your heel and longest toe, and measure between them. As a guide, 22.5 cm is EU 36, 24 cm is 38, 25 cm is 40, 26.5 cm is 42, 28 cm is 44 and 29 cm is 46."],
    ["When should I measure my feet?", "In the evening, when they are at their largest. Measure both and fit the bigger one."],
    ["How do I look after leather shoes?", "Rest them a day between wears, keep their shape with shoe trees or paper, and dry them away from direct heat."],
  ],
  bags: [
    ["Which size of bag do I need?", "A clutch takes a phone, cards and keys. A handbag adds a purse and a small bottle. For a laptop, compare its width with the inside of the bag, not the outside."],
    ["How do I keep a bag in shape?", "Fill it with paper when you put it away, stand it upright, and keep it in a cloth bag. Plastic traps damp."],
    ["How do I clean leather?", "Use a soft, dry cloth first. Blot spills and don't rub them, and test any cleaner on a hidden spot."],
  ],
  watches: [
    ["What does water resistance mean?", "It is a test pressure, not a depth to swim to. 30 m copes with splashes, 100 m is fine for swimming, and 200 m or more suits diving."],
    ["Quartz or automatic?", "Quartz runs on a battery, keeps better time and needs little care. Automatic winds itself as you move your arm, and needs a service every few years."],
    ["What size of watch suits my wrist?", "Measure round your wrist. Under 16 cm, look at cases up to about 36 mm. From 16 to 18 cm, try 38 to 42 mm. Above that, larger cases sit well."],
  ],
  fragrance: [
    ["Eau de parfum or eau de toilette?", "Eau de parfum holds more perfume oil, so it is usually stronger and lasts longer. Eau de toilette is lighter, which suits hot days."],
    ["Where should I spray it?", "On warm skin, such as the neck and wrists. Let it dry on its own, because rubbing wears away the first notes."],
    ["How should I store perfume?", "In its box, somewhere cool and dark. Heat and sunlight change the scent."],
  ],
  eyewear: [
    ["Do dark lenses protect my eyes?", "Not by themselves. Look for UV400 or 100% UV protection on the label, whatever the colour of the lens."],
    ["What do the numbers inside a frame mean?", "They are millimetres: the width of one lens, the bridge over your nose, then the length of the arm. Match them to a pair that already fits."],
    ["Which frame suits my face?", "Try the opposite of your face's shape: angular frames on a round face, and round or curved frames on a square one."],
  ],
  leather: [
    ["How do I choose a belt size?", "Measure a belt you wear, from the buckle to the hole you use. Without one, go one size above your trouser waist."],
    ["How do I measure for a hat?", "Run a tape round your head, about 2 cm above the ears and across the middle of the forehead. That number in centimetres is your hat size."],
    ["How do I look after felt hats?", "Brush them in one direction with a soft brush, lift them by the brim, and rest them upside down so the brim stays flat."],
  ],
};
