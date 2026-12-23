import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskDoor } from "@/components/DeskDoor";
import { DeskTop } from "@/components/DeskTop";
import { PieceForm } from "@/components/PieceForm";
import { keptOf } from "@/lib/catalogue";
import { atDesk } from "@/lib/desk";
import { payMode } from "@/lib/mode";

export const metadata: Metadata = { title: "Change a piece", robots: { index: false, follow: false } };

export default async function ChangePiecePage({ params, searchParams }: PageProps<"/desk/pieces/[id]">) {
  const { id } = await params;
  const { saved } = await searchParams;
  if (payMode() === "closed" || !(await atDesk()))
    return (
      <>
        <h1 className="page-title band">Change a piece</h1>
        <DeskDoor back={`/desk/pieces/${encodeURIComponent(id)}`} />
      </>
    );
  const kept = await keptOf(id);
  if (!kept) notFound();
  const { _id, rev, ...draft } = kept;
  return (
    <>
      <DeskTop title={kept.name} />
      <PieceForm key={`${rev} ${saved}`} id={_id} from={draft} saved={saved === "yes"} />
    </>
  );
}
