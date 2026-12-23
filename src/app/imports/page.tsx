import type { Metadata } from "next";
import { ImportDesk } from "@/components/ImportDesk";
import { Shelf } from "@/components/Shelf";
import { catalogue } from "@/lib/catalogue";
import { mixed } from "@/lib/pieces";
import { listed } from "@/lib/seo";

export const metadata: Metadata = {
  ...listed("/imports"),
  title: "Import from Alibaba, 1688, AliExpress and Temu",
  description: "Found a piece on Alibaba, 1688, AliExpress, Temu, Jumia or a Shopify store? See how importing it through Everything Jewelry will work.",
};

export default async function ImportsPage() {
  return (
    <>
      <ImportDesk title="h1" />
      <div className="shelves home-shelves">
        <Shelf title="Or take one from our shelves" pieces={mixed(await catalogue(), 14)} href="/catalogue" />
      </div>
    </>
  );
}
