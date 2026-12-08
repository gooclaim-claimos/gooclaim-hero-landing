import { useState, type CSSProperties, type ReactNode } from "react";
import { useOnScreen } from "./useMotionOk";

/**
 * Orbit rings: icons riding concentric rings around a centre, each ring
 * turning at its own pace and direction, every icon counter-turning so it
 * stays upright. Plain CSS rotation (no script per frame), paused whenever
 * the rings are off screen; reduced motion gets the rings standing still.
 *
 * Sizes are in % of the square box, so it scales with its container.
 */
export interface Ring {
  key: string;
  /** Radius in % of the box width (50 = touches the edge). */
  radius: number;
  /** Seconds for one full turn. */
  seconds: number;
  reverse?: boolean;
  /** Colour of this ring's line; defaults to the shared `line`. */
  line?: string;
  items: { key: string; node: ReactNode; label: string }[];
}

export const orbitCss =
  `@keyframes gcOrbit{to{transform:rotate(360deg)}}` +
  `@keyframes gcOrbitBack{to{transform:translate(-50%,-50%) rotate(-360deg)}}` +
  `.gc-orbit-ring{animation:gcOrbit var(--sec) linear infinite;animation-direction:var(--dir)}` +
  `.gc-orbit-item{animation:gcOrbitBack var(--sec) linear infinite;animation-direction:var(--dir)}` +
  `.gc-orbit[data-on="false"] .gc-orbit-ring,.gc-orbit[data-on="false"] .gc-orbit-item{animation-play-state:paused}` +
  `.gc-orbit-tile{transition:transform .25s cubic-bezier(.16,1,.3,1)}.gc-orbit-tile:hover{transform:scale(1.12)}` +
  `@media (prefers-reduced-motion:reduce){.gc-orbit-ring,.gc-orbit-item{animation:none}}`;

interface Props {
  rings: Ring[];
  centre: ReactNode;
  tile: { bg: string; border: string; shadow: string };
  line: string;
  /** Tile size in px for the inner ring; outer rings get slightly smaller tiles. */
  tileSize?: number;
  style?: CSSProperties;
}

/** A tile size that shrinks with the box: full size at 600px wide. */
const fit = (px: number) => `clamp(30px, ${((px / 600) * 100).toFixed(2)}cqw, ${px}px)`;

export default function OrbitRings({ rings, centre, tile, line, tileSize = 56, style }: Props) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const on = useOnScreen(box, "100px");

  return (
    <div ref={setBox} className="gc-orbit" data-on={on} style={{ position: "relative", width: "100%", aspectRatio: "1 / 1", containerType: "inline-size", ...style }}>
      <style>{orbitCss}</style>
      {/* First, so its glow sits behind the rings. */}
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}>{centre}</div>
      {rings.map((r, ri) => {
        const size = tileSize - ri * 6;
        const vars = { ["--sec" as string]: `${r.seconds}s`, ["--dir" as string]: r.reverse ? "reverse" : "normal" };
        return (
          <div key={r.key} style={{ position: "absolute", inset: 0 }}>
            <span aria-hidden="true" style={{ position: "absolute", left: `${50 - r.radius}%`, top: `${50 - r.radius}%`, width: `${r.radius * 2}%`, height: `${r.radius * 2}%`, borderRadius: 999, border: `1px dashed ${r.line ?? line}`, opacity: r.line ? 0.5 : 1 }} />
            <div className="gc-orbit-ring" style={{ position: "absolute", inset: 0, ...vars }}>
              {r.items.map((it, i) => {
                const a = (i / r.items.length) * Math.PI * 2 + ri * 0.4;
                const left = 50 + r.radius * Math.cos(a);
                const top = 50 + r.radius * Math.sin(a);
                return (
                  <div key={it.key} className="gc-orbit-item" style={{ position: "absolute", left: `${left}%`, top: `${top}%`, transform: "translate(-50%, -50%)", ...vars }}>
                    <div className="gc-orbit-tile" title={it.label} style={{ width: fit(size), height: fit(size), borderRadius: Math.round(size * 0.3), background: tile.bg, border: `1px solid ${tile.border}`, boxShadow: tile.shadow, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {it.node}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
