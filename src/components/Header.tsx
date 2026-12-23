"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { floors } from "@/lib/floors";
import { BagButton } from "./Bag";
import { Gem } from "./Gem";
import { FloorLink } from "./Lift";
import { Mark } from "./Mark";
import { Search } from "./Search";

export function Header() {
  const menu = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const hide = () => menu.current?.hidePopover();
  useEffect(() => menu.current?.hidePopover(), [path]);
  return (
    <header className="top band">
      <Link href="/" className="brand">
        <Mark name="crownCut" motion="assemble" />
        <span>Everything Jewelry</span>
      </Link>
      <nav aria-label="Main">
        <button type="button" popoverTarget="floors">
          Floors
        </button>
        <Links />
      </nav>
      <div className="top-tools">
        <Search />
        <Link href="/saved" className="icon-button saved-link" aria-label="Saved pieces">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M7 4h10l4 6-9 10L3 10zM3 10h18M9 10l3 10 3-10-3-6z" />
          </svg>
        </Link>
        <BagButton />
        <button type="button" popoverTarget="floors" className="icon-button menu-button" aria-label="Open the menu">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
        </button>
      </div>
      <div id="floors" popover="auto" ref={menu} className="floors-menu">
        <ol>
          {[...floors].reverse().map((f) => (
            <li key={f.id}>
              <FloorLink id={f.id} onRide={hide} current={path === `/floor/${f.id}`}>
                <span>{f.level}</span>
                <Gem floor={f} />
                {f.name}
              </FloorLink>
            </li>
          ))}
        </ol>
        <nav aria-label="Menu">
          <Links />
          <Link href="/saved">Saved</Link>
          <Link href="/order">Your orders</Link>
        </nav>
      </div>
    </header>
  );
}

function Links() {
  return (
    <>
      <Link href="/catalogue">Catalogue</Link>
      <Link href="/catalogue?for=women">Women</Link>
      <Link href="/catalogue?for=men">Men</Link>
      <Link href="/pre-order">Pre-order</Link>
      <Link href="/imports">Imports</Link>
    </>
  );
}
