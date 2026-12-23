"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { find } from "@/lib/find";
import { naira } from "@/lib/pieces";
import { Pic } from "./Pic";
import { usePieces } from "./Pieces";

export function Search() {
  const box = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const router = useRouter();
  const pieces = usePieces();
  const hits = useMemo(() => (text.trim() ? find(text, pieces) : []), [text, pieces]);
  const close = () => box.current?.close();
  return (
    <>
      <button type="button" className="icon-button" aria-label="Search the store" onClick={() => box.current?.showModal()}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
      </button>
      <dialog ref={box} className="search" aria-label="Search the store" onClick={(e) => e.target === e.currentTarget && close()}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            close();
            router.push(`/catalogue?q=${encodeURIComponent(text.trim())}`);
          }}
        >
          <label htmlFor="search" className="sr">
            Search
          </label>
          <input id="search" type="search" autoFocus autoComplete="off" placeholder="Try ruby, loafer or watch" value={text} onChange={(e) => setText(e.target.value)} />
          <button type="button" className="quiet" onClick={close}>
            Close
          </button>
        </form>
        <div aria-live="polite">
          {text.trim() && hits.length === 0 && <p>Nothing matches “{text.trim()}”. Try a colour, a kind of piece or a floor.</p>}
          <ul>
            {hits.slice(0, 6).map(({ piece, colour }) => (
              <li key={piece.id}>
                <Link href={`/piece/${piece.id}${colour === piece.colours[0] ? "" : `?colour=${colour.id}`}`} onClick={close}>
                  <Pic img={colour.img} alt="" sizes="72px" />
                  <span>
                    <strong>{piece.name}</strong>
                    {colour.name}, {naira(piece.price)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {hits.length > 6 && (
            <Link href={`/catalogue?q=${encodeURIComponent(text.trim())}`} className="text-link" onClick={close}>
              See all {hits.length}
            </Link>
          )}
        </div>
      </dialog>
    </>
  );
}
