import type { Metadata } from "next";
import { ImportDesk } from "@/components/ImportDesk";
import { Shelf } from "@/components/Shelf";
import { mixed } from "@/lib/pieces";

export const metadata: Metadata = { title: "Imports" };

export default function ImportsPage() {
  return (
    <>
      <ImportDesk title="h1" />
      <div className="shelves home-shelves">
        <Shelf title="Or take one from our shelves" pieces={mixed(14)} href="/catalogue" />
      </div>
    </>
  );
}
