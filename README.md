# Everything Jewelry

The storefront, built with [Next.js](https://nextjs.org).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

- `src/lib/floors.ts` holds the seven floors: their stone, colours and shelves.
- `src/lib/catalogue.ts` keeps the shop's own pieces and says what the store shows. `src/lib/samples.ts` holds the made-up pieces that fill the shelves until then.
- `src/lib/hall.ts` builds the 3D walk on the homepage with three.js.
- `src/lib/guides.ts` holds the buying advice at the foot of each floor.
- `src/lib/store.ts` keeps the bag, saved pieces and links to past orders in the visitor's browser.
- `src/lib/stores.ts` lists the stores the import box recognises.
- `src/lib/marks.ts` holds the logo artwork, and `src/lib/gem.ts` draws the stones.
- `public/pieces` holds one picture for each colour of a sample, named `<piece>-<colour>.webp`, with a 320px copy in `small` and a 480px copy in `medium`.
- `public/crown` and `public/spin` hold the frames of the crown and of the pieces that turn. `public/crown/small` holds the crown at 480px for phones.

## Adding pieces

Sign in at `/desk/pieces` with the desk passcode. Pieces go in MongoDB (`pieces` in the `everything_jewelry` database), and their photos go in Vercel Blob in two sizes. Photos with a clear background are set on the shelf like the samples; others are shown as photos.

- Stock is counted for each colour and size. A paid order takes pieces out of stock, except a test order. Pre-orders have no stock.
- Samples can be taken off one floor at a time, and none are shown once real payments are on.
- Pages are kept ready-made and redrawn when a piece changes. Production and preview share pieces and photos, but a change made on one can take 5 minutes to show on the other.

To add a sample, add a line in `samples.ts` and its picture, then run `node scripts/sizes.mjs` to make the smaller copies. Pictures are square, with a clear background and the piece standing 10% up from the bottom edge.

## Orders and payments

- `src/lib/terms.ts` holds the rules: the pre-order deposit, the steps an order passes through, and the states we deliver to.
- `src/lib/orders.ts` keeps orders in MongoDB. `src/lib/pay.ts` talks to Paystack.
- `/checkout` places an order, `/order` finds one again, and `/desk` is where the shop sees orders and moves them along.

| Variable | What it does |
| --- | --- |
| `MONGODB_URI` | The MongoDB address. Orders always go in the `everything_jewelry` database. Checkout stays closed without it. |
| `DESK_PASSCODE` | Opens `/desk`. Changing it signs everyone out. |
| `BLOB_READ_WRITE_TOKEN` | Opens the photo store. Vercel sets it when a Blob store is connected. |
| `PAYSTACK_SECRET_KEY` | Without it, a practice page stands in for the card page. A `sk_test_` key uses Paystack's test mode. |
| `PAYSTACK_WEBHOOK_SECRET` | The `whsec_` secret from Paystack. Point the webhook at `/api/paystack`. |
| `PAYMENTS_LIVE` | Must be `yes` before a live key is accepted. |

Orders made in practice or test mode are marked as tests and delete themselves after 60 days. Emails to customers are not connected yet.

Import quotes are not connected yet.

## Search engines

`src/lib/seo.ts` holds the site's address and decides what search engines may list. A page is listed only if its metadata uses `listed()`. The shop's own pieces are listed as soon as they are shown, with their price and whether they are in stock. Pages for samples stay out.

`public/google665b3b52854cd2ea.html` proves to Google Search Console that the site is ours. Keep it, or Google drops the verification.
