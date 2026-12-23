import "server-only";
import { del, put } from "@vercel/blob";
import sharp, { type Sharp } from "sharp";
import { db } from "./db";
import { code } from "./orders";
import { picSrc } from "./pics";

/** Photos live in Vercel Blob, which is connected to the project with either of these. */
export const photosReady = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export class NotAPhoto extends Error {}

const LARGE = 1200;
const SMALL = 480;

/** Sizes a photo, puts it in the photo store and returns its name. A clear background is kept, and the piece is set down where the samples stand. */
export async function keepPhoto(file: Buffer) {
  const { data, info } = await sharp(file, { limitInputPixels: 60_000_000 })
    .rotate()
    .resize(LARGE, LARGE, { fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 1 })
    .toBuffer({ resolveWithObject: true })
    .catch((e) => {
      throw new NotAPhoto(String(e));
    });
  const alpha = info.channels === 4 || info.channels === 2 ? (await sharp(data).stats()).channels.at(-1)! : null;
  const cut = !!alpha && alpha.min < 10 && alpha.mean < 245;
  let large: Buffer;
  if (cut) {
    // The piece fills most of a square and stands a tenth of the way up, as the shelves expect
    const piece = await sharp(data).trim({ background: "#0000", threshold: 8 }).resize(Math.round(LARGE * 0.88), Math.round(LARGE * 0.82), { fit: "inside" }).png().toBuffer({ resolveWithObject: true });
    large = await sharp({ create: { width: LARGE, height: LARGE, channels: 4, background: "#0000" } })
      .composite([{ input: piece.data, left: Math.round((LARGE - piece.info.width) / 2), top: Math.round(LARGE * 0.9 - piece.info.height) }])
      .png({ compressionLevel: 1 })
      .toBuffer();
  } else large = await sharp(data).flatten({ background: "#fff" }).png({ compressionLevel: 1 }).toBuffer();
  const folder = `${cut ? "cut" : "photo"}/${code(16)}`;
  const send = async (name: string, picture: Sharp) =>
    put(`${folder}/${name}.webp`, await picture.webp({ quality: 80, alphaQuality: 90 }).toBuffer(), { access: "public", contentType: "image/webp", cacheControlMaxAge: 31_536_000 });
  const [{ url }] = await Promise.all([send("large", sharp(large)), send("small", sharp(large).resize(SMALL, SMALL, { fit: "cover" }))]);
  return url.replace(/\/large\.webp$/, "");
}

/** Deletes photos that no piece and no order shows any more. Failing here only leaves a spare file behind. */
export async function dropPhotos(imgs: string[]) {
  try {
    const store = await db();
    for (const img of imgs) {
      const [piece, order] = await Promise.all([
        store.collection("pieces").findOne({ "colours.photos": img }, { projection: { _id: 1 } }),
        store.collection("orders").findOne({ "lines.img": img }, { projection: { _id: 1 } }),
      ]);
      if (!piece && !order) await del([picSrc(img, "large"), picSrc(img, "small")]);
    }
  } catch (e) {
    console.error("Photos not deleted", e);
  }
}
