// Makes any missing smaller copies of the pictures in public/pieces.
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";

const from = "public/pieces";
for (const [name, width] of [["small", 320], ["medium", 480]]) {
  mkdirSync(`${from}/${name}`, { recursive: true });
  for (const file of readdirSync(from)) {
    const to = `${from}/${name}/${file}`;
    if (file.endsWith(".webp") && !existsSync(to)) await sharp(`${from}/${file}`).resize(width).webp({ quality: 76, alphaQuality: 85 }).toFile(to);
  }
}
