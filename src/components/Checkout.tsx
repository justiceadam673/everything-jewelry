"use client";

import { useRef, useState, useSyncExternalStore, useTransition, type FormEvent, type HTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { placeOrder, type Field, type Placed } from "@/app/actions";
import { naira } from "@/lib/pieces";
import { rememberOrder, useStore } from "@/lib/store";
import { inBag, states, sums } from "@/lib/terms";
import { Costs } from "./Bag";
import { Lines } from "./Lines";
import { usePieces } from "./Pieces";

const never = () => () => {};

export function Checkout({ mode }: { mode: "practice" | "test" | "live" | "closed" }) {
  const { bag } = useStore();
  const here = useSyncExternalStore(never, () => true, () => false); // the bag is only known in the browser
  const lines = inBag(bag, usePieces());
  const cost = sums(lines);
  const attempt = useRef("");
  const [answer, setAnswer] = useState<Extract<Placed, { problem: string }> | null>(null);
  const [going, setGoing] = useState(false);
  const [pending, start] = useTransition();
  const busy = pending || going;

  if (!here) return <div className="catalogue-wait" />;
  if (!lines.length)
    return (
      <div className="nothing band">
        <p>Your bag is empty, so there is nothing to pay for yet.</p>
        <Link href="/catalogue" className="button">
          Open the catalogue
        </Link>
      </div>
    );
  if (mode === "closed")
    return (
      <div className="nothing band">
        <p>Checkout is not open yet. Your bag is kept in this browser until it is.</p>
      </div>
    );

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const customer = Object.fromEntries(new FormData(form)) as Record<Field, string>;
    attempt.current ||= crypto.randomUUID();
    start(async () => {
      let got: Placed;
      try {
        got = await placeOrder({ attempt: attempt.current, bag: lines.map((l) => l.line), seen: cost.today, customer });
      } catch {
        got = { problem: "We could not reach the store. Check your connection and try again. You will not be charged twice." };
      }
      if ("go" in got) {
        rememberOrder(got.code, got.key);
        setGoing(true);
        location.assign(got.go);
        return;
      }
      setAnswer(got);
      const first = got.fields && Object.keys(got.fields)[0];
      if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    });
  };
  const wrong = answer?.fields ?? {};
  /** A mark goes away as soon as its field is touched. The next try checks everything again. */
  const touched = (e: FormEvent<HTMLFormElement>) => {
    const { name } = e.target as HTMLInputElement;
    if (!wrong[name as Field]) return;
    const fields = { ...wrong };
    delete fields[name as Field];
    setAnswer(Object.keys(fields).length ? { problem: answer!.problem, fields } : null);
  };

  return (
    <form className="checkout band" noValidate onSubmit={submit} onChange={touched}>
      <div className="checkout-form">
        {mode !== "live" && <p className="test-note">This is a test checkout. No money is taken and nothing is sent, so made-up details are fine.</p>}
        <fieldset>
          <legend>Who is it for?</legend>
          <Box name="name" label="Full name" wrong={wrong.name}>
            {(p) => <input {...p} autoComplete="name" />}
          </Box>
          <Box name="email" label="Email" wrong={wrong.email}>
            {(p) => <input {...p} type="email" autoComplete="email" />}
          </Box>
          <Box name="phone" label="Phone" wrong={wrong.phone}>
            {(p) => <input {...p} type="tel" autoComplete="tel" />}
          </Box>
        </fieldset>
        <fieldset>
          <legend>Where should it go?</legend>
          <Box name="address" label="Street and house number" wrong={wrong.address} wide>
            {(p) => <input {...p} autoComplete="street-address" />}
          </Box>
          <Box name="city" label="Town or city" wrong={wrong.city}>
            {(p) => <input {...p} autoComplete="address-level2" />}
          </Box>
          <Box name="state" label="State" wrong={wrong.state}>
            {(p) => (
              <select {...p} defaultValue="" autoComplete="address-level1">
                <option value="" disabled>
                  Pick a state
                </option>
                {states.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
          </Box>
          <Box name="note" label="Anything we should know? (optional)" wide>
            {(p) => <textarea {...p} rows={3} maxLength={500} />}
          </Box>
        </fieldset>
      </div>
      <aside className="summary">
        <h2>Your order</h2>
        <Lines lines={lines.map(({ line, piece, colour }) => ({ ...line, floor: piece.floor, name: piece.name, colourName: colour.name, img: colour.img, sizeLabel: piece.sizes?.label ?? null, price: piece.price, preorder: !!piece.preorder }))} />
        <Costs {...cost} />
        <button type="submit" className="button gold" aria-disabled={busy}>
          {busy ? "Opening payment" : `Pay ${naira(cost.today)}`}
        </button>
        <p className="need" role="alert">
          {answer?.problem}
        </p>
      </aside>
    </form>
  );
}

type BoxProps = { id: string; name: string } & HTMLAttributes<HTMLElement>;
function Box({ name, label, wrong, wide, children }: { name: Field; label: string; wrong?: string; wide?: boolean; children: (props: BoxProps) => ReactNode }) {
  return (
    <div className={wide ? "box wide" : "box"}>
      <label htmlFor={`to-${name}`}>{label}</label>
      {children({ id: `to-${name}`, name, "aria-invalid": !!wrong, "aria-describedby": wrong ? `wrong-${name}` : undefined })}
      {wrong && (
        <p id={`wrong-${name}`} className="need">
          {wrong}
        </p>
      )}
    </div>
  );
}
