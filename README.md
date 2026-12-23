# Everything Jewelry

The storefront, built with [Next.js](https://nextjs.org).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

- `src/lib/pieces.ts` holds the catalogue. The pieces and prices in it are samples.
- `src/lib/stores.ts` lists the stores the import box recognises.
- `src/lib/marks.ts` holds the logo artwork.
- `public/crown` holds the frames of the turning crown.

Checkout and import quotes are not connected yet, and the site asks search engines not to list it until launch (`robots` in `src/app/layout.tsx`).
