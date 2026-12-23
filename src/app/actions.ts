"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { catalogueNow } from "@/lib/catalogue";
import { atDesk, closeDesk, openDesk } from "@/lib/desk";
import { closePayment, createOrder, moveOrder, orderByEmail, orderByKey, TooBusy, type Customer, type OrderLine } from "@/lib/orders";
import { orderLink, payLink } from "@/lib/pay";
import { payMode } from "@/lib/mode";
import type { Line } from "@/lib/store";
import { inBag, MOST_OF_ONE, states, sums, tracks, type Track } from "@/lib/terms";

const text = (value: unknown, most: number) => (typeof value === "string" ? value.trim().slice(0, most) : "");

export type Field = keyof Customer;
export type Placed = { go: string; code: string; key: string } | { problem: string; fields?: Partial<Record<Field, string>> };

function readCustomer(from: Partial<Record<Field, unknown>>) {
  const customer: Customer = {
    name: text(from.name, 100),
    email: text(from.email, 200),
    phone: text(from.phone, 30),
    address: text(from.address, 300),
    city: text(from.city, 100),
    state: text(from.state, 40),
    note: text(from.note, 500),
  };
  const fields: Partial<Record<Field, string>> = {};
  if (customer.name.length < 2) fields.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email)) fields.email = "Enter an email address, like ada@example.com.";
  const digits = customer.phone.replace(/\D/g, "").length;
  if (digits < 10 || digits > 15) fields.phone = "Enter a phone number with at least 10 digits.";
  if (customer.address.length < 5) fields.address = "Enter the street and house number.";
  if (!customer.city) fields.city = "Enter your town or city.";
  if (!states.includes(customer.state)) fields.state = "Pick a state.";
  return { customer, fields };
}

/** Prices come from the catalogue here, never from the browser. */
async function readLines(bag: unknown): Promise<OrderLine[] | string> {
  const changed = "Something in your bag has changed. Open the bag, check each piece and try again.";
  if (!Array.isArray(bag) || !bag.length || bag.length > 40) return changed;
  const lines = inBag(bag.filter((l): l is Line => !!l && typeof l === "object"), await catalogueNow());
  const fine = lines.every(({ line, piece }) => Number.isInteger(line.count) && line.count >= 1 && line.count <= MOST_OF_ONE && (piece.sizes ? piece.sizes.options.includes(line.size ?? "") : line.size === null));
  if (!fine || lines.length !== bag.length) return changed;
  const gone = lines.find((l) => l.count > l.left);
  if (gone) {
    const which = [gone.piece.name, gone.line.size && `${gone.piece.sizes?.label} ${gone.line.size}`].filter(Boolean).join(", ");
    return gone.left < 1 ? `${which} has just sold out. Take it out of your bag to go on.` : `There ${gone.left === 1 ? "is" : "are"} only ${gone.left} left of ${which}. Lower the number in your bag to go on.`;
  }
  return lines.map(({ line, piece, colour }) => ({
    piece: piece.id, floor: piece.floor, name: piece.name, colour: colour.id, colourName: colour.name, img: colour.img,
    size: line.size, sizeLabel: piece.sizes?.label ?? null, count: line.count, price: piece.price, preorder: !!piece.preorder,
  }));
}

export async function placeOrder(asked: { attempt: string; bag: Line[]; seen: number; customer: Partial<Record<Field, string>> }): Promise<Placed> {
  const mode = payMode();
  if (mode === "closed") return { problem: "Checkout is not open yet. Your bag is safe in this browser." };
  const { customer, fields } = readCustomer(asked?.customer ?? {});
  if (Object.keys(fields).length) return { problem: "Check the details marked in red.", fields };
  let lines;
  try {
    lines = await readLines(asked.bag);
  } catch (e) {
    console.error("Catalogue not read", e);
    return { problem: "We could not check your bag, and nothing was charged. Try again in a moment." };
  }
  if (typeof lines === "string") return { problem: lines };
  const cost = sums(lines);
  if (cost.today !== asked.seen) return { problem: "A price has changed since you opened this page. Refresh it to see the new total." };

  const attempt = createHash("sha256").update(JSON.stringify([text(asked.attempt, 60), customer, lines, mode])).digest("hex");
  let order;
  try {
    order = await createOrder({ attempt, customer, lines, ...cost, test: mode !== "live" });
  } catch (e) {
    if (e instanceof TooBusy) return { problem: "We are taking a lot of orders right now. Nothing was charged. Try again in a few minutes." };
    console.error("Order not saved", e);
    return { problem: "We could not save your order, and nothing was charged. Try again in a moment." };
  }
  const known = { code: order._id, key: order.key };
  try {
    return { go: (await payLink(order)) ?? orderLink(order), ...known };
  } catch (e) {
    console.error("Payment not started", e);
    return { go: `${orderLink(order)}&pay=retry`, ...known }; // the order is kept, and its page offers the payment again
  }
}

export async function payNow(code: string, key: string) {
  const order = await orderByKey(text(code, 20), text(key, 40));
  if (!order) redirect("/order");
  let go;
  try {
    go = (await payLink(order)) ?? orderLink(order);
  } catch (e) {
    console.error("Payment not started", e);
    go = `${orderLink(order)}&pay=retry`;
  }
  redirect(go);
}

/** The stand-in card page. It only works while no Paystack key is set. */
export async function practicePay(code: string, key: string, ref: string, approve: boolean) {
  const order = await orderByKey(text(code, 20), text(key, 40));
  const payment = order?.payments.find((p) => p.ref === ref);
  if (!order || payment?.by !== "practice" || payMode() !== "practice") redirect("/order");
  if (payment.status === "waiting") await closePayment(ref, approve ? "paid" : "failed");
  redirect(orderLink(order));
}

export async function findOrder(_: string, form: FormData): Promise<string> {
  const typed = text(form.get("code"), 20).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^EJ/, "");
  if (payMode() === "closed") return "Orders are not open yet.";
  let order;
  try {
    order = await orderByEmail(`EJ-${typed}`, text(form.get("email"), 200));
  } catch (e) {
    console.error("Order not found", e);
    return "We could not look that up just now. Try again in a moment.";
  }
  if (!order) return "No order matches that number and email. Check both and try again.";
  redirect(orderLink(order));
}

export async function signIn(_: string, form: FormData): Promise<string> {
  if (!(await openDesk(text(form.get("passcode"), 200)))) {
    await new Promise((done) => setTimeout(done, 800));
    return "That passcode is not right.";
  }
  const back = text(form.get("back"), 100);
  redirect(back.startsWith("/desk/pieces") ? back : "/desk");
}
export async function signOut() {
  await closeDesk();
  redirect("/desk");
}
export async function move(code: string, track: Track, from: number, by: 1 | -1) {
  if (!(await atDesk())) redirect("/desk");
  if (typeof code !== "string" || !Object.hasOwn(tracks, track) || !Number.isInteger(from) || (by !== 1 && by !== -1)) return;
  await moveOrder(code, track, from, by);
  revalidatePath("/desk");
}
