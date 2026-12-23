"use client";

import { useState } from "react";
import { storeFor, stores } from "@/lib/stores";

export function ImportDesk({ title: Title = "h2" }: { title?: "h1" | "h2" }) {
  const [link, setLink] = useState("");
  const [asked, setAsked] = useState(false);
  const store = storeFor(link);

  let message = "Pick a store to see how it works, or paste your own link.";
  if (asked) message = link.trim() ? "Quote requests are not open yet. Keep this link for when they are." : "Paste a product link first.";
  else if (store) message = `That is a link from ${store.name}. We check the piece, then quote the price, shipping and duty.`;
  else if (link.trim()) message = "We do not know this store yet, but you can still ask for a quote.";

  const change = (value: string) => {
    setLink(value);
    setAsked(false);
  };

  return (
    <section id="imports" className="imports band">
      <Title>Found it on another store? Paste the link</Title>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setAsked(true);
        }}
      >
        <label htmlFor="link">Product link</label>
        <div className="import-row">
          <input id="link" type="url" inputMode="url" autoComplete="off" placeholder="https://" value={link} onChange={(e) => change(e.target.value)} />
          <button type="submit" className="button">
            Get a quote
          </button>
        </div>
      </form>
      <p aria-live="polite">{message}</p>
      <div role="group" aria-label="Stores we import from" className="stores">
        {stores.map((s) => (
          <button key={s.name} type="button" aria-pressed={store === s} onClick={() => change(s.example)}>
            {s.name}
          </button>
        ))}
      </div>
    </section>
  );
}
