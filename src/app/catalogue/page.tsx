import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalogue, CatalogueFromLink } from "@/components/Catalogue";
import { listed } from "@/lib/seo";

export const metadata: Metadata = {
  ...listed("/catalogue"),
  title: "Catalogue of jewelry, shoes, bags and watches",
  description: "Browse every floor of Everything Jewelry in one place, for women and men: rings, chains, heels, sneakers, handbags, watches, perfume, sunglasses and belts.",
};

export default function CataloguePage() {
  return (
    <>
      <h1 className="page-title band">The catalogue</h1>
      <Suspense fallback={<Catalogue />}>
        <CatalogueFromLink />
      </Suspense>
    </>
  );
}
