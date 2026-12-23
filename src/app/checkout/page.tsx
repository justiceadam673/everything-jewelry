import type { Metadata } from "next";
import { connection } from "next/server";
import { Checkout } from "@/components/Checkout";
import { payMode } from "@/lib/mode";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  await connection(); // the payment set-up is read when the page is asked for, not when it is built
  return (
    <>
      <h1 className="page-title band">Checkout</h1>
      <Checkout mode={payMode()} />
    </>
  );
}
