"use client";

import { useRef, useState, ViewTransition } from "react";
import { useSearchParams } from "next/navigation";
import { floorOf } from "@/lib/floors";
import { leftOf, naira, pieceIn, type Piece } from "@/lib/pieces";
import { DEPOSIT, depositOf } from "@/lib/terms";
import { SaveButton, useAdd, useBag } from "./Bag";
import { Gem } from "./Gem";
import { FloorLink } from "./Lift";
import { Pic } from "./Pic";
import { usePieces } from "./Pieces";
import { Spin } from "./Spin";
import { Stage } from "./Stage";

export function PieceFromLink({ id }: { id: string }) {
  return <PieceView id={id} asked={useSearchParams().get("colour")} />;
}

export function PieceView({ id, asked }: { id: string; asked: string | null }) {
  const piece = pieceIn(usePieces(), id);
  return piece ? <View key={id} piece={piece} asked={asked} /> : null;
}

function View({ piece, asked }: { piece: Piece; asked: string | null }) {
  const floor = floorOf(piece.floor)!;
  const [colourId, setColour] = useState(asked);
  const colour = piece.colours.find((c) => c.id === colourId) ?? piece.colours[0];
  const photos = [colour.img, ...(colour.more ?? [])];
  const [at, setAt] = useState(0);
  const photo = photos[at] ?? photos[0];
  const [size, setSize] = useState<string | null>(null);
  const [need, setNeed] = useState(false);
  const [added, setAdded] = useState(false);
  const [turning, setTurning] = useState(false);
  const picture = useRef<HTMLDivElement>(null);
  const add = useAdd();
  const { drawer } = useBag();
  const left = leftOf(piece, colour.id, size);
  const canTurn = piece.spins && colour === piece.colours[0];

  return (
    <div className="piece-page">
      <Stage floor={floor} className="piece-stage">
        <Gem floor={floor} live />
        <div ref={picture} className={piece.hangs ? "piece-pic hangs" : "piece-pic"}>
          {turning && canTurn ? (
            <Spin id={piece.id} name={piece.name} />
          ) : (
            <ViewTransition name={`piece-${piece.id}`} share="morph" default="none">
              <Pic key={photo} img={photo} alt={`${piece.name} in ${colour.name.toLowerCase()}`} sizes="(max-width: 1000px) 90vw, 640px" eager />
            </ViewTransition>
          )}
        </div>
        {canTurn && (
          <button type="button" className="turn-button" aria-pressed={turning} onClick={() => setTurning(!turning)}>
            {turning ? "Stop turning" : "Turn it round"}
          </button>
        )}
      </Stage>
      <div className="piece-info">
        <FloorLink id={floor.id} className="text-link">
          Floor {floor.level}, {floor.name}
        </FloorLink>
        <h1>{piece.name}</h1>
        <p className="lead">{piece.detail}</p>
        <p className="price">{naira(piece.price)}</p>
        {photos.length > 1 && (
          <div className="thumbs" role="group" aria-label="Photos">
            {photos.map((p, i) => (
              <button key={p} type="button" aria-label={`Photo ${i + 1} of ${photos.length}`} aria-pressed={p === photo} onClick={() => setAt(i)}>
                <Pic img={p} alt="" sizes="72px" />
              </button>
            ))}
          </div>
        )}
        <fieldset>
          <legend>
            Colour: <strong>{colour.name}</strong>
          </legend>
          <div className="swatches big" hidden={piece.colours.length < 2}>
            {piece.colours.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.name}
                aria-pressed={c === colour}
                style={{ background: c.hex }}
                onClick={() => {
                  setColour(c.id);
                  setAt(0);
                  if (size && leftOf(piece, c.id, size) < 1) setSize(null);
                  setAdded(false);
                }}
              />
            ))}
          </div>
        </fieldset>
        {piece.sizes && (
          <fieldset aria-describedby={need ? "need-size" : undefined}>
            <legend>{piece.sizes.label}</legend>
            <div className="sizes">
              {piece.sizes.options.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={s === size}
                  disabled={leftOf(piece, colour.id, s) < 1}
                  onClick={() => {
                    setSize(s);
                    setNeed(false);
                    setAdded(false);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <p id="need-size" className="need" aria-live="polite">
              {need && "Pick a size first."}
            </p>
          </fieldset>
        )}
        <div className="buttons">
          <button
            type="button"
            className="button gold"
            disabled={left < 1}
            onClick={() => {
              if (piece.sizes && !size) return setNeed(true);
              add({ piece: piece.id, colour: colour.id, size }, picture.current?.querySelector("img") ?? null, left);
              setAdded(true);
            }}
          >
            {left < 1 ? "Sold out" : piece.preorder ? "Add pre-order to bag" : "Add to bag"}
          </button>
          <SaveButton id={piece.id} name={piece.name} />
        </div>
        {left > 0 && left <= 3 && (size || !piece.sizes) && <p className="few">Only {left} left</p>}
        <p className="added" aria-live="polite">
          {added && (
            <button type="button" className="quiet" onClick={() => drawer.current?.showModal()}>
              It is in your bag. Open it
            </button>
          )}
        </p>
        {piece.preorder && (
          <p className="note">
            Pre-order: pay a {DEPOSIT}% deposit of {naira(depositOf(piece.price))} today and {naira(piece.price - depositOf(piece.price))} when it arrives.
          </p>
        )}
        {piece.about && <p className="about">{piece.about}</p>}
        {piece.sample && <p className="note">Sample piece and price.</p>}
      </div>
    </div>
  );
}
