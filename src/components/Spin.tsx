"use client";

import { useEffect, useRef, useState } from "react";

const FRAMES = 36;
const SIZE = 480;

/** A full turn of a piece. Goes round once by itself, then follows the finger or the arrow keys. */
export function Spin({ id, name }: { id: string; name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let gone = false;
    let raf = 0;
    let at = 0;
    let speed = 0;
    let drag: number | null = null;
    let last = 0;
    const show = (i: number) => {
      const f = frames[((Math.round(i) % FRAMES) + FRAMES) % FRAMES];
      if (!f.complete || !f.naturalWidth) return;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(f, 0, 0, SIZE, SIZE);
    };
    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (drag === null) {
        at += speed * dt;
        speed *= Math.exp(-dt * 1.1);
      }
      show(at);
      if (!gone && (drag !== null || Math.abs(speed) > 0.8)) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (raf || gone) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const frames = Array.from({ length: FRAMES }, (_, i) => {
      const img = new Image();
      img.src = `/spin/${id}/${String(i).padStart(2, "0")}.webp`;
      return img;
    });
    frames.forEach((f, i) =>
      f
        .decode()
        .catch(() => {}) // a missing frame is skipped
        .then(() => {
          if (gone) return;
          if (i === 0) show(0);
          setLoaded((n) => n + 1);
        }),
    );
    Promise.allSettled(frames.map((f) => f.decode())).then(() => {
      if (gone || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      speed = FRAMES * 1.12;
      wake();
    });
    const down = (e: PointerEvent) => {
      drag = e.clientX;
      speed = 0;
      el.setPointerCapture(e.pointerId);
      wake();
    };
    const move = (e: PointerEvent) => {
      if (drag === null) return;
      const by = ((e.clientX - drag) / el.clientWidth) * FRAMES;
      drag = e.clientX;
      at += by;
      speed = Math.max(-90, Math.min(90, by * 40));
    };
    const up = () => {
      drag = null;
      wake();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      at = Math.round(at) + (e.key === "ArrowRight" ? 1 : -1);
      speed = 0;
      show(at);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("keydown", key);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("keydown", key);
    };
  }, [id]);

  return (
    <>
      <canvas ref={canvas} width={SIZE} height={SIZE} tabIndex={0} role="img" aria-label={`${name}, turning. Use the left and right arrow keys.`} className="spin" />
      <p className="spin-note">{loaded < FRAMES ? "Bringing it round" : "Drag to turn it"}</p>
    </>
  );
}
