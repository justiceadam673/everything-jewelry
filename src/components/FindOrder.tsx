"use client";

import { useActionState } from "react";
import Link from "next/link";
import { findOrder } from "@/app/actions";
import { useStore } from "@/lib/store";

export function FindOrder() {
  const { orders } = useStore();
  const [problem, find, pending] = useActionState(findOrder, "");
  return (
    <div className="find band">
      {orders.length > 0 && (
        <ul className="find-mine">
          {orders.map((o) => (
            <li key={o.code}>
              <Link href={`/order/${o.code}?key=${o.key}`}>
                <strong>{o.code}</strong>
                <span>{o.paid ? "Follow it" : "Not paid yet"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <form action={find}>
        <h2>Find an order</h2>
        <div className="box">
          <label htmlFor="find-code">Order number</label>
          <input id="find-code" name="code" placeholder="EJ-" autoComplete="off" autoCapitalize="characters" required />
        </div>
        <div className="box">
          <label htmlFor="find-email">Email you ordered with</label>
          <input id="find-email" name="email" type="email" autoComplete="email" required />
        </div>
        <button type="submit" className="button" disabled={pending}>
          Find it
        </button>
        <p className="need" role="alert">
          {problem}
        </p>
      </form>
    </div>
  );
}
