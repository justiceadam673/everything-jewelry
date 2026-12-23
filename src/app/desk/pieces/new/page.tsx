import type { Metadata } from "next";
import { connection } from "next/server";
import { DeskDoor } from "@/components/DeskDoor";
import { DeskTop } from "@/components/DeskTop";
import { PieceForm } from "@/components/PieceForm";
import { atDesk } from "@/lib/desk";
import { payMode } from "@/lib/mode";

export const metadata: Metadata = { title: "Add a piece", robots: { index: false, follow: false } };

export default async function NewPiecePage() {
  await connection();
  if (payMode() === "closed" || !(await atDesk()))
    return (
      <>
        <h1 className="page-title band">Add a piece</h1>
        <DeskDoor back="/desk/pieces/new" />
      </>
    );
  return (
    <>
      <DeskTop title="Add a piece" />
      <PieceForm />
    </>
  );
}
