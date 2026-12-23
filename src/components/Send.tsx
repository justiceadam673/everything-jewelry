"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** A submit button that cannot be pressed twice. */
export function Send({ className, children }: { className?: string; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {children}
    </button>
  );
}
