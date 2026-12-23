"use client";

import { createContext, use, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { floorOf, type Floor } from "@/lib/floors";
import { Gem } from "./Gem";

const CLOSE = 620;
const HOLD = 420;
const OPEN = 760;
type Phase = "closing" | "riding" | "opening";

const LiftContext = createContext<(floor: Floor) => void>(() => {});

/** The gold lift. Its doors close over the page, the next floor loads behind them, and they open again. */
export function LiftProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [ride, setRide] = useState<{ to: Floor; phase: Phase } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const href = ride ? `/floor/${ride.to.id}` : "";

  const call = useCallback(
    (to: Floor) => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      setRide({ to, phase: "closing" });
      later(CLOSE, () => {
        router.push(`/floor/${to.id}`);
        setRide({ to, phase: "riding" });
      });
      // Never leave anyone stuck behind the doors if the page is slow or fails.
      later(6000, () => setRide(null));
    },
    [router],
  );

  const arrived = ride?.phase === "riding" && path === href;
  useEffect(() => {
    if (!arrived) return;
    const a = setTimeout(() => setRide((r) => r && { ...r, phase: "opening" }), HOLD);
    return () => clearTimeout(a);
  }, [arrived]);
  const opening = ride?.phase === "opening";
  useEffect(() => {
    if (!opening) return;
    const a = setTimeout(() => {
      timers.current.forEach(clearTimeout);
      setRide(null);
    }, OPEN);
    return () => clearTimeout(a);
  }, [opening]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return (
    <LiftContext value={call}>
      {children}
      {ride && (
        <div className="lift" data-phase={ride.phase} style={{ "--glow": ride.to.stone } as CSSProperties} role="status">
          <div className="lift-door" />
          <div className="lift-door" />
          <div className="lift-sign">
            <Gem floor={ride.to} live />
            <p>
              Floor {ride.to.level}
              <strong>{ride.to.name}</strong>
            </p>
          </div>
        </div>
      )}
    </LiftContext>
  );
}

/** A link to a floor that rides the lift. Behaves as a plain link for new tabs and reduced motion. */
export function FloorLink({ id, className, children, style, onRide, current }: { id: string; className?: string; children: ReactNode; style?: CSSProperties; onRide?: () => void; current?: boolean }) {
  const call = use(LiftContext);
  const path = usePathname();
  const floor = floorOf(id)!;
  return (
    <Link
      href={`/floor/${id}`}
      className={className}
      style={style}
      aria-current={current ? "page" : undefined}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        onRide?.();
        if (path === `/floor/${id}` || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        call(floor);
      }}
    >
      {children}
    </Link>
  );
}
