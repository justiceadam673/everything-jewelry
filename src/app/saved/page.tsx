import type { Metadata } from "next";
import { Saved } from "@/components/Saved";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return (
    <>
      <h1 className="page-title band">Saved pieces</h1>
      <Saved />
    </>
  );
}
