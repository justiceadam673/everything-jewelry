"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deletePiece, savePiece, type Draft, type Trouble } from "@/app/desk/actions";
import { floorOf, floors } from "@/lib/floors";
import { palette, type Left } from "@/lib/pieces";
import { shrink } from "@/lib/shrink";
import { Pic } from "./Pic";

const sizeKinds: { id: string; name: string; options: string }[] = [
  { id: "", name: "No sizes", options: "" },
  { id: "Ring size", name: "Ring sizes", options: "J, L, N, P, R, T, V" },
  { id: "EU size", name: "Shoe sizes (EU)", options: "36, 37, 38, 39, 40, 41, 42" },
  { id: "Waist, inches", name: "Belt or waist sizes", options: "30, 32, 34, 36, 38, 40, 42" },
  { id: "Length, inches", name: "Chain lengths", options: "16, 18, 20, 22, 24" },
  { id: "Size", name: "Other sizes", options: "S, M, L, XL" },
];
const split = (text: string) => [...new Set(text.split(/[,\n]/).map((s) => s.trim()).filter(Boolean))];
const digits = (text: string) => text.replace(/\D/g, "").slice(0, 11);
const commas = (n: string) => (n ? Number(n).toLocaleString("en-NG") : "");
const spot = (colour: string, size: string | null) => JSON.stringify([colour, size]);

type Shot = { key: string; img?: string; problem?: string };
type Look = { key: number; id: string; name: string; shots: Shot[] };

/** Adds a piece, or changes the one it is given. */
export function PieceForm({ id = null, from, saved }: { id?: string | null; from?: Draft; saved?: boolean }) {
  const router = useRouter();
  const [floor, setFloor] = useState(from?.floor ?? "jewelry");
  const [shelf, setShelf] = useState(from?.shelf ?? "");
  const [name, setName] = useState(from?.name ?? "");
  const [detail, setDetail] = useState(from?.detail ?? "");
  const [about, setAbout] = useState(from?.about ?? "");
  const [who, setWho] = useState<Draft["for"]>(from?.for ?? "everyone");
  const [price, setPrice] = useState(from?.price ? String(from.price) : "");
  const [preorder, setPreorder] = useState(from?.preorder ?? false);
  const [shown, setShown] = useState(from?.shown ?? true);
  const [looks, setLooks] = useState<Look[]>(() => from?.colours.map((c, key) => ({ key, id: c.id, name: c.name, shots: c.photos.map((img) => ({ key: img, img })) })) ?? [{ key: 0, id: "gold", name: "", shots: [] }]);
  const [kind, setKind] = useState(from?.sizes?.label ?? "");
  const [sizeText, setSizeText] = useState(from?.sizes?.options.join(", ") ?? "");
  const [counts, setCounts] = useState<Record<string, string>>(() => Object.fromEntries((from?.stock ?? []).map((s) => [spot(s.colour, s.size), String(s.count)])));
  const [trouble, setTrouble] = useState<Trouble>({});
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState(saved ?? false);
  const [dirty, setDirty] = useState(false);
  const [sure, setSure] = useState(false);
  const [pending, start] = useTransition();
  const nextKey = useRef(looks.length);
  const form = useRef<HTMLFormElement>(null);

  const shelves = floorOf(floor)!.shelves;
  const sizes = kind ? split(sizeText) : [];
  const loading = looks.some((l) => l.shots.some((s) => !s.img && !s.problem));
  const kinds = kind && !sizeKinds.some((k) => k.id === kind) ? [...sizeKinds, { id: kind, name: kind, options: "" }] : sizeKinds;

  useEffect(() => {
    if (!dirty) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", stay);
    return () => removeEventListener("beforeunload", stay);
  }, [dirty]);

  const touch = (part?: keyof Trouble) => {
    setDirty(true);
    setDone(false);
    setProblem("");
    if (part) setTrouble((t) => ({ ...t, [part]: undefined }));
  };
  const setLook = (key: number, change: (l: Look) => Look) => setLooks((all) => all.map((l) => (l.key === key ? change(l) : l)));
  const setShots = (key: number, change: (s: Shot[]) => Shot[]) => setLook(key, (l) => ({ ...l, shots: change(l.shots) }));

  async function addPhotos(look: number, files: File[]) {
    touch("colours");
    const waiting = files.map((file) => ({ file, key: crypto.randomUUID() }));
    setShots(look, (s) => [...s, ...waiting.map(({ key }) => ({ key }))]);
    // One at a time, which is kinder to a slow connection
    for (const { file, key } of waiting) {
      let got: { img?: string; problem?: string };
      try {
        const body = await shrink(file);
        const res = await fetch("/desk/photo", { method: "POST", body });
        got = await res.json().catch(() => ({ problem: "The photo could not be saved just now. Try again in a moment." }));
      } catch (e) {
        got = { problem: e instanceof TypeError ? "The connection dropped. Try that photo again." : (e as Error).message };
      }
      setShots(look, (s) => s.map((x) => (x.key === key ? { key, ...got } : x)));
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    if (loading) return setProblem("Wait for the photos to finish, then save.");
    const colours = looks.map((l) => ({ id: l.id, name: l.name, photos: l.shots.flatMap((s) => s.img ?? []) }));
    const stock: Left[] = colours.flatMap((c) => (kind ? sizes : [null]).map((size) => ({ colour: c.id, size, count: Number(counts[spot(c.id, size)] || 0) })));
    if (!preorder && !stock.some((s) => counts[spot(s.colour, s.size)])) {
      setTrouble({ stock: "Say how many you have. Enter 0 if it is sold out." });
      return setProblem("Check the parts marked in red.");
    }
    const draft: Draft = {
      floor, shelf, name, detail, about, for: who, price: price ? Number(price) : null, preorder, shown, colours, stock,
      sizes: kind ? { label: kind, options: sizes } : null,
    };
    setProblem("");
    start(async () => {
      let got;
      try {
        got = await savePiece(id, draft, from?.stock ?? []);
      } catch {
        got = { problem: "The connection dropped. Everything is still here, so try again." };
      }
      if ("id" in got) {
        setDirty(false);
        setTrouble({});
        setDone(true);
        router.replace(`/desk/pieces/${got.id}?saved=yes`, { scroll: !id });
        return;
      }
      setProblem(got.problem);
      setTrouble(("trouble" in got && got.trouble) || {});
      requestAnimationFrame(() => form.current?.querySelector(".need:not(:empty)")?.scrollIntoView({ block: "center", behavior: "smooth" }));
    });
  };

  return (
    <form ref={form} className="piece-form band" noValidate onSubmit={submit}>
      <section>
        <h2>Photos and colours</h2>
        <p className="note">The first photo is the main one. Photos with a clear background stand on the shelf like the samples.</p>
        {looks.map((look) => (
          <div key={look.key} className="look">
            <ul className="shots">
              {look.shots.map((s, i) => (
                <li key={s.key}>
                  {s.img ? <Pic img={s.img} alt={`Photo ${i + 1}`} sizes="120px" /> : <span className="shot-wait">{s.problem ?? "Adding"}</span>}
                  {s.img && i > 0 && (
                    <button type="button" className="quiet" onClick={() => { touch(); setShots(look.key, (all) => [s, ...all.filter((x) => x !== s)]); }}>
                      Make main
                    </button>
                  )}
                  {(s.img || s.problem) && (
                    <button type="button" className="quiet" aria-label={`Remove photo ${i + 1}`} onClick={() => { touch(); setShots(look.key, (all) => all.filter((x) => x !== s)); }}>
                      Remove
                    </button>
                  )}
                </li>
              ))}
              {look.shots.length < 8 && (
                <li>
                  <label className="shot-add">
                    <input
                      type="file"
                      accept="image/*,.heic,.heif"
                      multiple
                      className="sr"
                      onChange={(e) => {
                        const files = [...(e.target.files ?? [])].slice(0, 8 - look.shots.length);
                        e.target.value = "";
                        if (files.length) addPhotos(look.key, files);
                      }}
                    />
                    Add photos
                  </label>
                </li>
              )}
            </ul>
            <div className="look-row">
              <div className="box">
                <label htmlFor={`colour-${look.key}`}>Colour</label>
                <div className="look-colour">
                  <span style={{ background: palette[look.id][1] }} />
                  <select
                    id={`colour-${look.key}`}
                    value={look.id}
                    onChange={(e) => {
                      touch("colours");
                      const to = e.target.value;
                      // The counts follow the colour, unless another colour already uses that name
                      if (!looks.some((l) => l.id === to)) setCounts((all) => Object.fromEntries(Object.entries(all).map(([k, v]) => { const [c, s] = JSON.parse(k); return [c === look.id ? spot(to, s) : k, v]; })));
                      setLook(look.key, (l) => ({ ...l, id: to, name: l.name === palette[l.id][0] ? "" : l.name }));
                    }}
                  >
                    {Object.entries(palette).map(([c, [n]]) => (
                      <option key={c} value={c}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="box">
                <label htmlFor={`called-${look.key}`}>Call it (optional)</label>
                <input id={`called-${look.key}`} value={look.name} maxLength={40} placeholder={palette[look.id][0]} onChange={(e) => { touch(); setLook(look.key, (l) => ({ ...l, name: e.target.value })); }} />
              </div>
              {looks.length > 1 && (
                <button type="button" className="quiet" onClick={() => { touch("colours"); setLooks((all) => all.filter((l) => l !== look)); }}>
                  Remove colour
                </button>
              )}
            </div>
          </div>
        ))}
        <Need>{trouble.colours}</Need>
        {looks.length < 12 && (
          <button
            type="button"
            className="button outline"
            onClick={() => {
              touch();
              const free = Object.keys(palette).find((c) => !looks.some((l) => l.id === c))!;
              setLooks((all) => [...all, { key: nextKey.current++, id: free, name: "", shots: [] }]);
            }}
          >
            Add another colour
          </button>
        )}
      </section>

      <section>
        <h2>About the piece</h2>
        <div className="box">
          <label htmlFor="name">Name</label>
          <input id="name" value={name} maxLength={80} placeholder="Solitaire ring" aria-invalid={!!trouble.name} onChange={(e) => { touch("name"); setName(e.target.value); }} />
          <Need>{trouble.name}</Need>
        </div>
        <div className="box">
          <label htmlFor="detail">In a few words</label>
          <input id="detail" value={detail} maxLength={120} placeholder="18k gold, round stone, six claws" aria-invalid={!!trouble.detail} onChange={(e) => { touch("detail"); setDetail(e.target.value); }} />
          <Need>{trouble.detail}</Need>
        </div>
        <div className="box">
          <label htmlFor="about">Full description (optional)</label>
          <textarea id="about" rows={5} value={about} maxLength={2000} onChange={(e) => { touch(); setAbout(e.target.value); }} />
        </div>
        <div className="look-row">
          <div className="box">
            <label htmlFor="floor">Floor</label>
            <select id="floor" value={floor} onChange={(e) => { touch("place"); setFloor(e.target.value as Draft["floor"]); setShelf(""); }}>
              {floors.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.level} {f.name}
                </option>
              ))}
            </select>
          </div>
          <div className="box">
            <label htmlFor="shelf">Shelf</label>
            <select id="shelf" value={shelf} aria-invalid={!!trouble.place} onChange={(e) => { touch("place"); setShelf(e.target.value); }}>
              <option value="" disabled>
                Pick a shelf
              </option>
              {shelves.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <Need>{trouble.place}</Need>
          </div>
        </div>
        <Choice label="Who is it for?" value={who} options={[["women", "Women"], ["men", "Men"], ["everyone", "Everyone"]]} onPick={(v) => { touch(); setWho(v); }} />
      </section>

      <section>
        <h2>Price and stock</h2>
        <div className="box">
          <label htmlFor="price">Price in naira</label>
          <input id="price" inputMode="numeric" autoComplete="off" value={commas(price)} placeholder="150,000" aria-invalid={!!trouble.price} onChange={(e) => { touch("price"); setPrice(digits(e.target.value)); }} />
          <Need>{trouble.price}</Need>
        </div>
        <Choice label="How is it sold?" value={preorder ? "later" : "now"} options={[["now", "I have it in stock"], ["later", "Pre-order"]]} onPick={(v) => { touch("stock"); setPreorder(v === "later"); }} />
        <div className="look-row">
          <div className="box">
            <label htmlFor="kind">Sizes</label>
            <select
              id="kind"
              value={kind}
              onChange={(e) => {
                touch("sizes");
                setKind(e.target.value);
                setSizeText(kinds.find((k) => k.id === e.target.value)?.options ?? "");
              }}
            >
              {kinds.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </div>
          {kind && (
            <div className="box">
              <label htmlFor="sizes">Which ones, with commas between</label>
              <input id="sizes" value={sizeText} aria-invalid={!!trouble.sizes} onChange={(e) => { touch("sizes"); setSizeText(e.target.value); }} />
              <Need>{trouble.sizes}</Need>
            </div>
          )}
        </div>
        {!preorder && (
          <fieldset className="stock">
            <legend>How many do you have?</legend>
            {looks.map((l) => (
              <div key={l.key}>
                {looks.length > 1 && <h3>{l.name || palette[l.id][0]}</h3>}
                <div className="stock-row">
                  {(kind ? sizes : [null]).map((s) => (
                    <label key={s ?? ""}>
                      <span className={s ? undefined : "sr"}>{s ?? "How many"}</span>
                      <input
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="0"
                        value={counts[spot(l.id, s)] ?? ""}
                        aria-label={[s ? `${kind} ${s}` : "How many", looks.length > 1 && (l.name || palette[l.id][0])].filter(Boolean).join(", ")}
                        onChange={(e) => { touch("stock"); const n = digits(e.target.value).slice(0, 5); setCounts((all) => ({ ...all, [spot(l.id, s)]: n })); }}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <Need>{trouble.stock}</Need>
          </fieldset>
        )}
        <label className="tick">
          <input type="checkbox" checked={shown} onChange={(e) => { touch(); setShown(e.target.checked); }} />
          Show it in the store
        </label>
      </section>

      <div className="save-bar">
        <p role="status" className={problem ? "need" : undefined}>
          {problem || (done && "Saved.")}
          {done && shown && id && <Link href={`/piece/${id}`}> See it in the store</Link>}
        </p>
        <button type="submit" className="button gold" aria-disabled={pending || loading}>
          {pending ? "Saving" : loading ? "Adding photos" : "Save"}
        </button>
      </div>

      {id && (
        <div className="desk-delete">
          {sure ? (
            <>
              <p>Delete {from?.name} for good? Past orders keep their record of it.</p>
              <button type="button" className="button" disabled={pending} onClick={() => { setDirty(false); start(() => deletePiece(id)); }}>
                Delete it
              </button>
              <button type="button" className="quiet" onClick={() => setSure(false)}>
                Keep it
              </button>
            </>
          ) : (
            <button type="button" className="quiet" onClick={() => setSure(true)}>
              Delete this piece
            </button>
          )}
        </div>
      )}
    </form>
  );
}

const Need = ({ children }: { children?: ReactNode }) => (children ? <p className="need">{children}</p> : null);

function Choice<T extends string>({ label, value, options, onPick }: { label: string; value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="choice">
      <p>{label}</p>
      <div className="sizes">
        {options.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={v === value} onClick={() => onPick(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
