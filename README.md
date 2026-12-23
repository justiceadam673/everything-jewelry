# Everything Jewelry

The storefront, built with [Next.js](https://nextjs.org).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

- `src/lib/floors.ts` holds the seven floors: their stone, colours and shelves.
- `src/lib/pieces.ts` holds the catalogue. The pieces and prices in it are samples.
- `src/lib/hall.ts` builds the 3D walk on the homepage with three.js.
- `src/lib/guides.ts` holds the buying advice at the foot of each floor.
- `src/lib/store.ts` keeps the bag and saved pieces in the visitor's browser.
- `src/lib/stores.ts` lists the stores the import box recognises.
- `src/lib/marks.ts` holds the logo artwork, and `src/lib/gem.ts` draws the stones.
- `public/pieces` holds one picture for each colour of a piece, named `<piece>-<colour>.webp`, with a 320px copy in `small` and a 480px copy in `medium`.
- `public/crown` and `public/spin` hold the frames of the crown and of the pieces that turn. `public/crown/small` holds the crown at 480px for phones.

To add a piece, add a line in `pieces.ts` and its picture, then run `node scripts/sizes.mjs` to make the smaller copies. Pictures are square, with a clear background and the piece standing 10% up from the bottom edge.

Checkout and import quotes are not connected yet.

## Search engines

`src/lib/seo.ts` holds the site's address and decides what search engines may list. A page is listed only if its metadata uses `listed()`. Pages for single pieces stay out of search while they are samples: set `listPieces` to `true` once `pieces.ts` holds the real catalogue. That also gives Google each piece's price and whether it is a pre-order.

`public/google665b3b52854cd2ea.html` proves to Google Search Console that the site is ours. Keep it, or Google drops the verification.
