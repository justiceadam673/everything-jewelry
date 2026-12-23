"use client";

import { useEffect, useRef } from "react";

const FRAMES = 72; // one eighth of a turn; the crown repeats eight times, so this loops
const W = 760;
const H = 720;
const src = (i: number, small = false) => `/crown/${small ? "small/" : ""}${String(i).padStart(2, "0")}.webp`;

/** The crowned diamond. Turns by itself and can be dragged round. */
export function Crown() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const frames: HTMLImageElement[] = [];
    let ready = false;
    let stopped = false;
    let visible = true;
    let raf = 0;
    let at = 0; // position in frames
    let speed = 0; // frames per second
    let drawn = -1;
    let last = 0;
    let dragX: number | null = null;

    const cruise = () => (reduce.matches ? 0 : 15);

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (dragX === null) {
        speed += (cruise() - speed) * Math.min(dt * 1.6, 1); // coast back to cruising speed
        at += speed * dt;
      }
      const i = ((Math.floor(at) % FRAMES) + FRAMES) % FRAMES;
      if (i !== drawn) {
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(frames[i], 0, 0, W, H);
        drawn = i;
        el.dataset.ready = "";
      }
      const resting = dragX === null && cruise() === 0 && Math.abs(speed) < 0.5;
      if (visible && !resting) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!ready || stopped || raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const down = (e: PointerEvent) => {
      if (!ready) return;
      dragX = e.clientX;
      speed = 0;
      el.setPointerCapture(e.pointerId);
      wake();
    };
    const move = (e: PointerEvent) => {
      if (dragX === null) return;
      const step = ((e.clientX - dragX) / el.clientWidth) * FRAMES * 3;
      dragX = e.clientX;
      at += step;
      speed = Math.max(-160, Math.min(160, step * 40));
    };
    const up = () => {
      dragX = null;
      wake();
    };

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    seen.observe(el);
    reduce.addEventListener("change", wake);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    const load = () => {
      if (stopped) return;
      const small = el.clientWidth <= 480;
      Promise.all(
        Array.from({ length: FRAMES }, (_, i) => {
          const img = new Image();
          img.src = src(i, small);
          frames[i] = img;
          return img.decode();
        }),
      )
        .then(() => {
          ready = true;
          wake();
        })
        .catch(() => {}); // the still picture underneath stays in place
    };
    // The turning frames are heavy, so let the page itself finish first
    if (document.readyState === "complete") load();
    else addEventListener("load", load, { once: true });

    return () => {
      stopped = true;
      removeEventListener("load", load);
      cancelAnimationFrame(raf);
      seen.disconnect();
      reduce.removeEventListener("change", wake);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className="crown">
      {/* eslint-disable-next-line @next/next/no-img-element -- first frame of the turntable, already sized and compressed */}
      <img src={src(0)} srcSet={`${src(0, true)} 480w, ${src(0)} ${W}w`} sizes="(max-width: 900px) 90vw, 640px" width={W} height={H} fetchPriority="high" alt="A gold crown set with diamonds, resting on one large diamond" />
      <canvas ref={canvas} width={W} height={H} aria-hidden="true" />
      {[
        [24, 57, 46, 0.4],
        [70, 63, 34, 2.1],
        [45, 12, 30, 3.3],
        [82, 49, 40, 1.3],
      ].map(([left, top, size, delay]) => (
        <Glint key={left} left={left} top={top} size={size} delay={delay} />
      ))}
    </div>
  );
}

export function Glint({ left, top, size, delay }: { left: number; top: number; size: number; delay: number }) {
  return (
    <svg
      className="glint"
      aria-hidden="true"
      viewBox="0 0 40 40"
      style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s` }}
    >
      <path d="M20 0Q21.5 18.5 40 20Q21.5 21.5 20 40Q18.5 21.5 0 20Q18.5 18.5 20 0Z" fill="#fff" />
    </svg>
  );
}
