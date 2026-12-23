import { revalidateTag } from "next/cache";
import { PIECES } from "@/lib/catalogue";
import { checkReference, fromPaystack } from "@/lib/pay";

/** Paystack calls this when a payment goes through, even if the customer never comes back to the site. */
export async function POST(request: Request) {
  const raw = await request.text();
  if (!fromPaystack(raw, request.headers)) return new Response("Bad signature", { status: 401 });
  const { event, data } = JSON.parse(raw);
  if (event === "charge.success" && typeof data?.reference === "string") {
    try {
      await checkReference(data.reference);
      revalidateTag(PIECES, { expire: 0 }); // the stock may have changed
    } catch (e) {
      console.error("Paystack webhook", e);
      return new Response("Try again", { status: 500 }); // Paystack sends it again later
    }
  }
  return new Response("OK");
}
