import Link from "next/link";
import { signOut } from "@/app/actions";
import { Send } from "./Send";

/** The head of every desk page. */
export function DeskTop({ title, at }: { title: string; at?: "orders" | "pieces" }) {
  return (
    <div className="desk-top band">
      <h1 className="page-title">{title}</h1>
      <nav aria-label="Desk">
        <Link href="/desk" aria-current={at === "orders" ? "page" : undefined}>
          Orders
        </Link>
        <Link href="/desk/pieces" aria-current={at === "pieces" ? "page" : undefined}>
          Pieces
        </Link>
        <form action={signOut}>
          <Send className="quiet">Lock the desk</Send>
        </form>
      </nav>
    </div>
  );
}
