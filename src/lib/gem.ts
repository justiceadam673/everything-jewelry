import type { Cut } from "./floors";

type P = [number, number];
export type GemFacet = { points: string; light: number };

/** Girdle outline of each cut, 16 points clockwise from the top, in a -1..1 box. */
function outline(cut: Cut): P[] {
  const at = (i: number) => (i / 16) * Math.PI * 2;
  const sup = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
  if (cut === "emerald") {
    const w = 0.76, h = 1, c = 0.3;
    return [[0, -h], [w - c, -h], [w - c / 2, -h + c / 2], [w, -h + c], [w, 0], [w, h - c], [w - c / 2, h - c / 2], [w - c, h], [0, h], [-w + c, h], [-w + c / 2, h - c / 2], [-w, h - c], [-w, 0], [-w, -h + c], [-w + c / 2, -h + c / 2], [-w + c, -h]];
  }
  if (cut === "hexagon") {
    const v: P[] = [0, 1, 2, 3, 4, 5].map((i) => [Math.sin((i * Math.PI) / 3), -Math.cos((i * Math.PI) / 3)]);
    return Array.from({ length: 16 }, (_, i) => {
      const t = (i / 16) * 6, k = Math.floor(t), f = t - k, a = v[k], b = v[(k + 1) % 6];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    });
  }
  return Array.from({ length: 16 }, (_, i): P => {
    const s = Math.sin(at(i)), c = -Math.cos(at(i));
    if (cut === "cushion") return [sup(s, 0.62) * 0.94, sup(c, 0.62) * 0.94];
    if (cut === "oval") return [s * 0.78, c];
    if (cut === "marquise") return [s * 0.52 * Math.abs(s) ** 0.35, c];
    if (cut === "pear") return [s * (c < 0 ? 0.78 * (1 + c * 0.55) ** 0.8 : 0.78), c < 0 ? c * 1.02 : c * 0.86];
    return [s, c];
  });
}

/** Facets of a stone seen from above, each with how much light it catches. */
export function facets(cut: Cut, size = 100): GemFacet[] {
  const girdle = outline(cut);
  const ring = (k: number, turn: number): P[] => girdle.map((_, i) => {
    const a = girdle[i], b = girdle[(i + 1) % 16];
    return [(a[0] + (b[0] - a[0]) * turn) * k, (a[1] + (b[1] - a[1]) * turn) * k];
  });
  const mid = ring(0.76, 0);
  const table = ring(0.52, 0).filter((_, i) => i % 2 === 0);
  const inner = ring(0.24, 0).filter((_, i) => i % 2 === 1);
  const out: GemFacet[] = [];
  const add = (pts: P[], seed: number) => {
    const x = pts.reduce((s, p) => s + p[0], 0) / pts.length, y = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const lit = 0.5 - 0.34 * (x * 0.55 + y * 0.83) + 0.3 * Math.sin(seed * 12.9898);
    out.push({ points: pts.map((p) => p.map((v) => (v * size).toFixed(1)).join(",")).join(" "), light: Math.max(0, Math.min(1, lit)) });
  };
  for (let i = 0; i < 16; i++) {
    const j = (i + 1) % 16;
    add([girdle[i], girdle[j], i % 2 ? mid[i] : mid[j]], i + 1);
  }
  for (let k = 0; k < 8; k++) {
    const i = k * 2, n = (i + 1) % 16, p = (i + 15) % 16, nk = (k + 1) % 8, pk = (k + 7) % 8;
    add([girdle[i], mid[n], table[k], mid[p]], k + 40);
    add([table[k], mid[n], table[nk]], k + 60);
    add([table[k], table[nk], inner[k]], k + 80);
    add([table[k], inner[k], [0, 0], inner[pk]], k + 100);
  }
  return out;
}

/** Mix two hex colours. */
export function mix(a: string, b: string, t: number) {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t).toString(16).padStart(2, "0")).join("")}`;
}
