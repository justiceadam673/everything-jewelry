"use client";

import { useEffect } from "react";
import { orderPaid, type Line } from "@/lib/store";

/** Empties the bag of what this order paid for. */
export function PaidHere({ code, orderKey, lines }: { code: string; orderKey: string; lines: Line[] }) {
  useEffect(() => orderPaid(code, orderKey, lines), [code, orderKey, lines]);
  return null;
}
