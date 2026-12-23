import type { Metadata } from "next";

export const site = "https://everything-jewelry.vercel.app";

/** Turn on once pieces.ts holds the real catalogue. It lets search engines list each piece's own page. */
export const listPieces: boolean = false;

/** Marks a page for search engines to list. Pages that don't use this stay out of search. */
export const listed = (path: string): Metadata => ({
  robots: { index: true, follow: true },
  alternates: { canonical: path },
});
