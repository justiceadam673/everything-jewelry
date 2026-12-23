import type { Metadata } from "next";
import { FindOrder } from "@/components/FindOrder";

export const metadata: Metadata = { title: "Your orders" };

export default function OrdersPage() {
  return (
    <>
      <h1 className="page-title band">Your orders</h1>
      <FindOrder />
    </>
  );
}
