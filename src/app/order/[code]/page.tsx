import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { payNow } from "@/app/actions";
import { Journey } from "@/components/Journey";
import { Lines } from "@/components/Lines";
import { Mark } from "@/components/Mark";
import { PaidHere } from "@/components/PaidHere";
import { Send } from "@/components/Send";
import { due, isPaid, orderByKey, paidSoFar, type Order } from "@/lib/orders";
import { checkPayment } from "@/lib/pay";
import { payMode } from "@/lib/mode";
import { naira } from "@/lib/pieces";

// The link holds the key to the order, so it must not travel to other sites.
export const metadata: Metadata = { title: "Your order", referrer: "no-referrer" };

/** Payments still open are checked with Paystack first, so the page is right even if its message to us is late. */
async function freshOrder(code: string, key: string) {
  const order = await orderByKey(code, key);
  const open = order?.payments.filter((p) => p.by === "paystack" && p.status !== "paid") ?? [];
  if (!open.length) return { order, unsure: false };
  const checks = await Promise.allSettled(open.map(checkPayment));
  checks.forEach((c) => c.status === "rejected" && console.error("Payment not checked", c.reason));
  return { order: await orderByKey(code, key), unsure: checks.some((c) => c.status === "rejected") };
}

function headline(order: Order) {
  const { stock, preorder } = order.stage;
  if (!isPaid(order, "today")) return "Almost yours";
  if ((stock ?? 3) === 3 && (preorder ?? 5) === 5) return "Delivered";
  if (due(order)) return "It has arrived";
  return stock === undefined ? "Your piece is reserved" : "Your order is in";
}

export default async function OrderPage({ params, searchParams }: PageProps<"/order/[code]">) {
  const { code } = await params;
  const { key, pay, reference } = await searchParams;
  if (typeof key !== "string" || payMode() === "closed") notFound();
  const { order, unsure } = await freshOrder(code, key);
  if (!order) notFound();
  const want = due(order);
  const started = isPaid(order, "today");
  const last = order.payments.findLast((p) => p.for === want?.for);
  const two = order.stage.stock !== undefined && order.stage.preorder !== undefined;

  return (
    <div className="order">
      <section className="order-top band">
        <Mark name="crownCut" on="dark" motion={started ? "assemble" : undefined} />
        <div>
          <h1>{headline(order)}</h1>
          <p>
            Order <strong>{order._id}</strong> for {order.customer.name}
          </p>
          {order.test && <p>This is a test order. No money was taken and nothing will be sent.</p>}
        </div>
      </section>

      {want && (
        <section className="order-due band">
          <div>
            <h2>{want.for === "today" ? `${naira(want.amount)} to pay` : `The balance is ${naira(want.amount)}`}</h2>
            <p role="status">
              {unsure || (reference && last?.status === "waiting")
                ? "We are still checking your last payment. Refresh this page in a minute before you pay again."
                : pay === "retry"
                  ? "The payment page did not open, and nothing was charged. Your order is kept here, so try again."
                  : last?.status === "failed"
                    ? "That payment did not go through. Your order is kept here, so you can try again."
                    : want.for === "today"
                      ? "Your order starts as soon as this is paid."
                      : "Pay it and we bring the piece to your door."}
            </p>
          </div>
          <form action={payNow.bind(null, order._id, order.key)}>
            <Send className="button">Pay {naira(want.amount)}</Send>
          </form>
        </section>
      )}

      <div className="order-body band">
        <div className="order-tracks">
          {started && order.stage.stock !== undefined && (
            <section>
              <h2>{two ? "Pieces in stock" : "Where it is"}</h2>
              <Journey track="stock" at={order.stage.stock} started={order.at} moves={order.moves} />
            </section>
          )}
          {started && order.stage.preorder !== undefined && (
            <section>
              <h2>{two ? "Pre-order pieces" : "Where it is"}</h2>
              <Journey track="preorder" at={order.stage.preorder} started={order.at} moves={order.moves} />
            </section>
          )}
          <section>
            <h2>Going to</h2>
            <p>
              {order.customer.address}, {order.customer.city}, {order.customer.state}
            </p>
            <p>{order.customer.phone}</p>
          </section>
          <section>
            <h2>Come back any time</h2>
            <p>
              Save this page, or open Your orders with the number {order._id} and {order.customer.email}. We do not send emails yet.
            </p>
          </section>
        </div>
        <aside className="summary">
          <h2>Your order</h2>
          <Lines lines={order.lines} />
          <dl className="costs">
            <dt>Total</dt>
            <dd>{naira(order.total)}</dd>
            <dt>Paid</dt>
            <dd>{naira(paidSoFar(order))}</dd>
            <dt className="costs-now">Left to pay</dt>
            <dd className="costs-now">{naira(Math.max(0, order.total - paidSoFar(order)))}</dd>
          </dl>
        </aside>
      </div>
      {started && <PaidHere code={order._id} orderKey={order.key} lines={order.lines.map(({ piece, colour, size, count }) => ({ piece, colour, size, count }))} />}
    </div>
  );
}
