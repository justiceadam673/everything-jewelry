import type { Metadata } from "next";
import { connection } from "next/server";
import { move, signOut } from "@/app/actions";
import { DeskDoor } from "@/components/DeskDoor";
import { Journey } from "@/components/Journey";
import { Lines } from "@/components/Lines";
import { Send } from "@/components/Send";
import { atDesk } from "@/lib/desk";
import { held, isPaid, latestOrders, paidSoFar, type Order } from "@/lib/orders";
import { payMode } from "@/lib/pay";
import { naira } from "@/lib/pieces";
import { tracks, type Track } from "@/lib/terms";

export const metadata: Metadata = { title: "Order desk", robots: { index: false, follow: false } };

const when = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

export default async function DeskPage() {
  await connection();
  if (payMode() === "closed" || !(await atDesk()))
    return (
      <>
        <h1 className="page-title band">Order desk</h1>
        <DeskDoor />
      </>
    );
  const orders = await latestOrders();
  const paid = orders.filter((o) => isPaid(o, "today"));
  const waiting = orders.filter((o) => !isPaid(o, "today"));
  return (
    <>
      <div className="desk-top band">
        <h1 className="page-title">Order desk</h1>
        <form action={signOut}>
          <Send className="quiet">Lock the desk</Send>
        </form>
      </div>
      <div className="desk band">
        {paid.length === 0 && <p>No paid orders yet. They appear here as soon as the first payment goes through.</p>}
        {paid.map((o) => (
          <DeskOrder key={o._id} order={o} />
        ))}
        {waiting.length > 0 && (
          <details>
            <summary>Not paid yet ({waiting.length})</summary>
            <ul>
              {waiting.map((o) => (
                <li key={o._id}>
                  {o._id}, {o.customer.name}, {naira(o.today)}, {when.format(o.at)}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </>
  );
}

function DeskOrder({ order }: { order: Order }) {
  const { customer: c } = order;
  const paid = paidSoFar(order);
  return (
    <article className="desk-order">
      <header>
        <h2>{order._id}</h2>
        <p>
          {when.format(order.at)}
          {order.test && ", test order"}
        </p>
      </header>
      <div className="desk-who">
        <p>
          <strong>{c.name}</strong>
          <br />
          <a href={`tel:${c.phone}`}>{c.phone}</a>
          <br />
          <a href={`mailto:${c.email}`}>{c.email}</a>
        </p>
        <p>
          {c.address}, {c.city}, {c.state}
          {c.note && (
            <>
              <br />
              Note: {c.note}
            </>
          )}
        </p>
        <p>
          Paid {naira(paid)} of {naira(order.total)}
          {paid > order.total && <strong className="need"> Paid twice, refund {naira(paid - order.total)}</strong>}
        </p>
      </div>
      <Lines lines={order.lines} />
      {(Object.keys(tracks) as Track[]).map((track) => {
        const at = order.stage[track];
        if (at === undefined) return null;
        const wait = held(order, track);
        return (
          <section key={track}>
            <h3>{track === "stock" ? "Pieces in stock" : "Pre-order pieces"}</h3>
            <Journey track={track} at={at} started={order.at} moves={order.moves} />
            <div className="desk-move">
              {wait ? (
                <p>{wait}</p>
              ) : (
                <form action={move.bind(null, order._id, track, at, 1)}>
                  <Send className="button gold">Mark as {tracks[track][at + 1].toLowerCase()}</Send>
                </form>
              )}
              {at > 0 && (
                <form action={move.bind(null, order._id, track, at, -1)}>
                  <Send className="quiet">Step back</Send>
                </form>
              )}
            </div>
          </section>
        );
      })}
    </article>
  );
}
