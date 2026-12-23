"use client";

const WIDEST = 1800;

/** Makes a photo from a phone or camera small enough to send, and upright. The photo store does the final sizing. */
export async function shrink(file: File): Promise<Blob> {
  let picture: ImageBitmap;
  try {
    picture = await createImageBitmap(file);
  } catch {
    const iphone = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
    throw new Error(iphone ? "This browser cannot open iPhone HEIC photos. Save it as a JPG first, or add it from the iPhone itself." : `${file.name} could not be opened as a photo. Try a JPG or PNG.`);
  }
  const by = Math.min(1, WIDEST / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * by));
  canvas.height = Math.max(1, Math.round(picture.height * by));
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const as = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.92));
  // Browsers that cannot write WebP hand back a PNG. That keeps a clear background, but is far too big for an ordinary photo.
  const webp = await as("image/webp");
  const clear = /png|webp|gif|avif|svg/.test(file.type);
  const out = webp?.type === "image/webp" || (webp && clear) ? webp : await as("image/jpeg");
  if (!out) throw new Error(`${file.name} could not be made ready. Try another photo.`);
  return out;
}
