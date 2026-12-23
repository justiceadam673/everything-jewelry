import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalogue } from "@/components/Catalogue";

export const metadata: Metadata = { title: "Catalogue" };

export default function CataloguePage() {
  return (
    <>
      <h1 className="page-title band">The catalogue</h1>
      <Suspense fallback={<div className="catalogue-wait" />}>
        <Catalogue />
      </Suspense>
    </>
  );
}
