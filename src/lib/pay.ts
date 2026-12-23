import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { closePayment, code, due, openPayment, orderByPayment, type Order, type Payment } from "./orders";

const API = "https://api.paystack.co";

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

async function paystack<T>(path: string, body?: object): Promise<T> {
  const res = await fetch(API + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.status) throw new Error(`Paystack ${path.split("/")[2]}: ${res.status} ${json?.message ?? ""}`);
  return json.data;
}

export const orderLink = (order: Pick<Order, "_id" | "key">) => `/order/${order._id}?key=${order.key}`;

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return `${h.get("x-forwarded-proto") ?? "http"}://${host}`;
}

/** Where to send the customer to pay what is due now, or null when nothing is. */
export async function payLink(order: Order): Promise<string | null> {
  const mode = payMode();
  if (mode === "closed") throw new Error("Payments are closed");
  if (order.test !== (mode !== "live")) throw new Error(`Order ${order._id} was not made in ${mode} mode`);
  const want = due(order);
  if (!want) return null;
  const by = mode === "practice" ? "practice" : "paystack";
  const open = order.payments.find((p) => p.for === want.for && p.status === "waiting");
  if (open?.by === by) return open.url;
  if (open) await closePayment(open.ref, "failed"); // left over from before the payment set-up changed

  const ref = `${order._id}-${code(12)}`;
  const url =
    by === "practice"
      ? `/pay/${ref}?key=${order.key}`
      : (
          await paystack<{ authorization_url: string }>("/transaction/initialize", {
            email: order.customer.email,
            amount: want.amount * 100, // Paystack counts in kobo
            currency: "NGN",
            reference: ref,
            callback_url: (await origin()) + orderLink(order),
            metadata: { order: order._id, for: want.for },
          })
        ).authorization_url;
  const standing = await openPayment(order._id, { ref, ...want, by, url, status: "waiting", at: new Date() });
  return standing?.url ?? null;
}

type Verified = { status: string; reference: string; amount: number; currency: string; domain: string };

/** Asks Paystack what became of a payment and writes it down. Paystack's answer is the only thing that marks one paid. */
export async function checkPayment(payment: Payment) {
  if (payment.by !== "paystack" || payment.status === "paid") return;
  const got = await paystack<Verified>(`/transaction/verify/${encodeURIComponent(payment.ref)}`);
  if (got.status === "success") {
    const right = got.reference === payment.ref && got.amount === payment.amount * 100 && got.currency === "NGN" && got.domain === (payMode() === "live" ? "live" : "test");
    if (right) await closePayment(payment.ref, "paid");
    else console.error(`Payment ${payment.ref} does not match its order: ${got.amount} ${got.currency} ${got.domain}`);
  } else if (got.status === "failed" || got.status === "reversed") await closePayment(payment.ref, "failed");
}
export async function checkReference(ref: string) {
  const payment = (await orderByPayment(ref))?.payments.find((p) => p.ref === ref);
  if (payment) await checkPayment(payment);
}

const sha512 = (secret: string, text: string) => createHmac("sha512", secret).update(text).digest("hex");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Paystack-Signature is `t=<seconds>,v1=<key id>:<hex>`, signed with the webhook secret. Accounts without one still send the older header. */
export function fromPaystack(raw: string, head: Headers, now = Date.now()) {
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET;
  if (secret) {
    const parts = (head.get("paystack-signature") ?? "").split(",").map((p) => p.trim());
    const t = parts.find((p) => p.startsWith("t="))?.slice(2) ?? "";
    if (!/^\d+$/.test(t) || Math.abs(now / 1000 - Number(t)) > 300) return false;
    const good = sha512(secret, `${t}.${raw}`);
    return parts.some((p) => p.startsWith("v1=") && same(p.slice(p.lastIndexOf(":") + 1), good));
  }
  const key = process.env.PAYSTACK_SECRET_KEY;
  return !!key && same(head.get("x-paystack-signature") ?? "", sha512(key, raw));
}
