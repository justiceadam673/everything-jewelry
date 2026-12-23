import "server-only";

/**
 * practice: no Paystack key yet, so a page of our own stands in for the card page.
 * test: Paystack with a test key. live: Paystack with a live key, and PAYMENTS_LIVE set to "yes".
 * closed: there is nowhere to keep orders, or a live key was added without PAYMENTS_LIVE.
 */
export function payMode(): "practice" | "test" | "live" | "closed" {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!process.env.MONGODB_URI) return "closed";
  if (!key) return process.env.PAYMENTS_LIVE === "yes" ? "closed" : "practice";
  if (key.startsWith("sk_test_")) return "test";
  return process.env.PAYMENTS_LIVE === "yes" ? "live" : "closed";
}
