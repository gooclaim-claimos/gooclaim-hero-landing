/**
 * Soft light that fades out on an ease-in-out curve. A plain two-stop fade drops
 * at one speed and stops dead, which the eye reads as an edge. Every one-colour
 * glow and every panel wash on the site comes from here.
 *
 * The stops are worked out here, not with CSS `color-mix`: a browser that does not
 * know it would drop the whole background, base colour included.
 */
const EASE: [at: number, strength: number][] = [[0, 100], [0.19, 93], [0.34, 80], [0.47, 64], [0.57, 49], [0.65, 37], [0.73, 26], [0.8, 16], [0.87, 8], [0.94, 2], [1, 0]];

/** "#RRGGBB" or "rgba(r,g,b,a)" as numbers. */
function parts(color: string): [r: number, g: number, b: number, a: number] {
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (hex) return [parseInt(hex[1], 16), parseInt(hex[2], 16), parseInt(hex[3], 16), 1];
  const rgba = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/.exec(color);
  if (rgba) return [+rgba[1], +rgba[2], +rgba[3], +rgba[4]];
  throw new Error(`glow: write the colour as #RRGGBB or rgba(r,g,b,a), not ${color}`);
}

function fade(color: string, end: number): string {
  const [r, g, b, a] = parts(color);
  return EASE.map(([at, k]) => `rgba(${r},${g},${b},${+((a * k) / 100).toFixed(4)}) ${+(at * end).toFixed(1)}%`).join(", ");
}

/** A round glow: `color` at the centre, gone at 65%. */
export const glow = (color: string) => `radial-gradient(circle, ${fade(color, 65)})`;

/** One corner of a panel's wash, e.g. `corner("80% 90% at 12% 15%", "#C7D2FE")`. */
export const corner = (shape: string, color: string) => `radial-gradient(${shape}, ${fade(color, 60)})`;
