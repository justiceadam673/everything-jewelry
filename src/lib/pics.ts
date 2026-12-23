/**
 * A picture is named in one of two ways:
 * - a file name in public/pieces, without the ending, for the samples;
 * - the address of a folder in the photo store, holding small.webp and large.webp.
 *   Under /cut/ the background is clear, so the piece stands on the shelf. Under /photo/ it is an ordinary photo.
 */
export const stored = (img: string) => /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/(cut|photo)\/[A-Z0-9]+$/.test(img);
export const isPhoto = (img: string) => img.startsWith("https://") && img.includes("/photo/");

/** Small is square. Large keeps the photo's own shape. */
export function picSrc(img: string, size: "small" | "large") {
  if (img.startsWith("https://")) return `${img}/${size}.webp`;
  return size === "small" ? `/pieces/small/${img}.webp` : `/pieces/${img}.webp`;
}
