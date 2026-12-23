import type { Metadata } from "next";

export const site = "https://everything-jewelry.vercel.app";

/** Turn on once pieces.ts holds the real catalogue. It lets search engines list each piece's own page. */
export const listPieces: boolean = false;

/** Marks a page for search engines to list. Pages that don't use this stay out of search. */
export const listed = (path: string): Metadata => ({
  robots: { index: true, follow: true },
  alternates: { canonical: path },
});

/** The trail of pages above this one, which Google can show in place of the bare address. */
export const trail = (...steps: [name: string, path: string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: steps.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: new URL(path, site).href })),
});
