import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { practicePay } from "@/app/actions";
import { Mark } from "@/components/Mark";
import { Send } from "@/components/Send";
import { orderByKey } from "@/lib/orders";
import { orderLink } from "@/lib/pay";
import { payMode } from "@/lib/mode";
import { naira } from "@/lib/pieces";

export const metadata: Metadata = { title: "Test payment", referrer: "no-referrer" };

/** Stands in for the card page until a Paystack key is added. It never asks for card details. */
export default async function PracticePage({ params, searchParams }: PageProps<"/pay/[ref]">) {
  const { ref } = await params;
  const { key } = await searchParams;
  if (typeof key !== "string" || payMode() !== "practice") notFound();
  const order = await orderByKey(ref.split("-").slice(0, 2).join("-"), key);
  const payment = order?.payments.find((p) => p.ref === ref);
  if (!order || !payment) notFound();
  if (payment.status !== "waiting") redirect(orderLink(order));
  return (
    <section className="practice band">
      <Mark name="crownCut" on="dark" motion="fire" />
      <h1>Test payment</h1>
      <p className="practice-sum">{naira(payment.amount)}</p>
      <p>
        {payment.for === "balance" ? "Balance" : "First payment"} for order {order._id}. The real card and bank transfer page opens here once a payment account is connected. Choose how this one should end.
      </p>
      <div className="buttons">
        <form action={practicePay.bind(null, order._id, order.key, ref, true)}>
          <Send className="button gold">Approve the payment</Send>
        </form>
        <form action={practicePay.bind(null, order._id, order.key, ref, false)}>
          <Send className="button pale">Decline it</Send>
        </form>
      </div>
    </section>
  );
}
