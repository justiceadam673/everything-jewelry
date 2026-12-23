import "server-only";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { MongoServerError, type Collection } from "mongodb";
import { takeStock } from "./catalogue";
import { db } from "./db";
import type { FloorId } from "./floors";
import { ARRIVED, tracks, type Track } from "./terms";

export type OrderLine = { piece: string; floor?: FloorId; name: string; colour: string; colourName: string; img: string; size: string | null; sizeLabel: string | null; count: number; price: number; preorder: boolean };
export type Customer = { name: string; email: string; phone: string; address: string; city: string; state: string; note: string };
export type Payment = { ref: string; for: "today" | "balance"; amount: number; by: "practice" | "paystack"; url: string; status: "waiting" | "paid" | "failed"; at: Date; paidAt?: Date };
export type Order = {
  /** The order number the customer sees. */
  _id: string;
  /** Opens the order page without signing in, so it only ever goes to the customer. */
  key: string;
  /** The same checkout sent twice finds the same order. */
  attempt: string;
  at: Date;
  customer: Customer;
  lines: OrderLine[];
  /** Whole naira. */
  total: number;
  today: number;
  later: number;
  payments: Payment[];
  stage: Partial<Record<Track, number>>;
  moves: { track: Track; to: number; at: Date }[];
  /** Paid for, but there were not enough in stock. */
  short?: string[];
  test: boolean;
  /** Test orders delete themselves on this date. */
  expires?: Date;
};

const TEST_DAYS = 60;
const MOST_PER_HOUR = 200;

let opened: Promise<Collection<Order>> | undefined;
function orders() {
  opened ??= (async () => {
    const all = (await db()).collection<Order>("orders");
    await all.createIndexes([
      { key: { attempt: 1 }, unique: true },
      { key: { "payments.ref": 1 } },
      { key: { at: -1 } },
      { key: { expires: 1 }, expireAfterSeconds: 0 },
    ]);
    return all;
  })().catch((e) => {
    opened = undefined; // try again on the next request
    throw e;
  });
  return opened;
}

// No 0, O, 1, I or L, so a number can be read out over the phone.
const letters = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const code = (length: number) => Array.from({ length }, () => letters[randomInt(letters.length)]).join("");
export function sameText(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export class TooBusy extends Error {}

export async function createOrder(from: Pick<Order, "attempt" | "customer" | "lines" | "total" | "today" | "later" | "test">): Promise<Order> {
  const all = await orders();
  const before = await all.findOne({ attempt: from.attempt });
  if (before) return before;
  const now = new Date();
  if ((await all.countDocuments({ at: { $gt: new Date(now.getTime() - 3_600_000) } }, { limit: MOST_PER_HOUR })) >= MOST_PER_HOUR) throw new TooBusy();
  const order: Order = {
    ...from,
    _id: `EJ-${code(8)}`,
    key: code(24),
    at: now,
    payments: [],
    stage: { ...(from.lines.some((l) => !l.preorder) && { stock: 0 }), ...(from.lines.some((l) => l.preorder) && { preorder: 0 }) },
    moves: [],
    ...(from.test && { expires: new Date(now.getTime() + TEST_DAYS * 86_400_000) }),
  };
  try {
    await all.insertOne(order);
    return order;
  } catch (e) {
    // The same checkout arrived twice at once, and the other one won.
    const other = e instanceof MongoServerError && e.code === 11000 ? await all.findOne({ attempt: from.attempt }) : null;
    if (other) return other;
    throw e;
  }
}

export async function orderByKey(id: string, key: string) {
  const order = await (await orders()).findOne({ _id: id });
  return order && sameText(order.key, key) ? order : null;
}
export async function orderByEmail(id: string, email: string) {
  const order = await (await orders()).findOne({ _id: id });
  return order && sameText(order.customer.email.toLowerCase(), email.toLowerCase()) ? order : null;
}
export const orderByPayment = async (ref: string) => (await orders()).findOne({ "payments.ref": ref });
export const latestOrders = async () => (await orders()).find().sort({ at: -1 }).limit(100).toArray();

export const isPaid = (order: Order, what: Payment["for"]) => order.payments.some((p) => p.for === what && p.status === "paid");
export const paidSoFar = (order: Order) => order.payments.reduce((n, p) => n + (p.status === "paid" ? p.amount : 0), 0);

/** The payment this order is waiting for, if any. */
export function due(order: Order): { for: Payment["for"]; amount: number } | null {
  if (!isPaid(order, "today")) return { for: "today", amount: order.today };
  if (order.later > 0 && !isPaid(order, "balance") && (order.stage.preorder ?? 0) >= ARRIVED) return { for: "balance", amount: order.later };
  return null;
}

/** Adds a payment unless one of the same kind is already open or paid. Says which one stands. */
export async function openPayment(id: string, payment: Payment): Promise<Payment | undefined> {
  const all = await orders();
  const { modifiedCount } = await all.updateOne(
    { _id: id, payments: { $not: { $elemMatch: { for: payment.for, status: { $in: ["waiting", "paid"] } } } } },
    { $push: { payments: payment } },
  );
  if (modifiedCount) return payment;
  return (await all.findOne({ _id: id }))?.payments.find((p) => p.for === payment.for && p.status === "waiting");
}
/** Safe to call more than once for the same payment. A paid one never goes back. */
export async function closePayment(ref: string, status: "paid" | "failed") {
  const all = await orders();
  const before = await all.findOneAndUpdate(
    { payments: { $elemMatch: { ref, status: { $ne: "paid" } } } },
    { $set: { "payments.$.status": status, ...(status === "paid" && { "payments.$.paidAt": new Date() }) } },
    { returnDocument: "before" },
  );
  // Test orders leave the real stock alone. The first full payment takes the pieces, and only once.
  if (!before || status !== "paid" || before.test || isPaid(before, "today") || before.payments.find((p) => p.ref === ref)?.for !== "today") return;
  try {
    const short = await takeStock(before.lines);
    if (short.length) await all.updateOne({ _id: before._id }, { $set: { short } });
  } catch (e) {
    console.error(`Stock not taken for ${before._id}`, e); // the payment stands either way
  }
}

/** Why this order cannot take its next step yet, or null when it can. */
export function held(order: Order, track: Track): string | null {
  const at = order.stage[track];
  if (at === undefined || at >= tracks[track].length - 1) return "Finished";
  if (!isPaid(order, "today")) return "Waiting for payment";
  if (track === "preorder" && at === ARRIVED && order.later > 0 && !isPaid(order, "balance")) return "Waiting for the balance";
  return null;
}
/** Moves an order one step from where the desk saw it, so two clicks never skip a step. */
export async function moveOrder(id: string, track: Track, from: number, by: 1 | -1) {
  const all = await orders();
  const order = await all.findOne({ _id: id });
  const to = from + by;
  if (!order || order.stage[track] !== from || to < 0 || (by === 1 && held(order, track))) return;
  await all.updateOne({ _id: id, [`stage.${track}`]: from }, { $set: { [`stage.${track}`]: to }, $push: { moves: { track, to, at: new Date() } } });
}
