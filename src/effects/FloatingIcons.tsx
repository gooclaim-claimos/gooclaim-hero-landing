import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useMotionOk } from "./useMotionOk";

/**
 * Floating icons: glass tiles that hang in the air at different depths. Near
 * tiles are larger and sharp, far ones smaller, softer and fainter; each one
 * bobs on its own slow cycle, and with a mouse the whole field leans a little
 * toward the cursor — near tiles more than far ones (parallax).
 *
 * The lean is one CSS variable pair written per frame on the field, so the
 * browser moves every tile on the compositor; nothing re-renders. Phones,
 * touch and reduced motion get the tiles standing still.
 */
export interface Floater {
  key: string;
  node: ReactNode;
  /** Position in the field, in % of its width and height. */
  x: number;
  y: number;
  /** 0 = far back, 1 = right in front. */
  depth: number;
  label?: string;
}

export const floatingIconsCss =
  `@keyframes gcBob{0%,100%{transform:translate3d(0,0,0) rotate(var(--r0))}50%{transform:translate3d(0,-10px,0) rotate(var(--r1))}}` +
  `.gc-float-bob{animation:gcBob var(--dur) cubic-bezier(.45,0,.55,1) infinite;animation-delay:var(--delay)}` +
  `.gc-float-tile{transition:transform .25s ease-out,box-shadow .25s}` +
  `.gc-float-tile:hover{transform:scale(1.08)}` +
  `@media (prefers-reduced-motion:reduce){.gc-float-bob{animation:none}}`;

interface Props {
  items: Floater[];
  tile: { bg: string; border: string; shadow: string; label: string };
  /** How far the nearest tile leans toward the cursor, in px. */
  lean?: number;
  style?: CSSProperties;
  className?: string;
}

export default function FloatingIcons({ items, tile, lean = 18, style, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const ok = useMotionOk({ finePointer: true, minWidth: 1024 });

  useEffect(() => {
    const el = ref.current;
    if (!ok || !el) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const step = () => {
      // Ease toward the cursor, so the field glides instead of jumping.
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--mx", x.toFixed(4));
      el.style.setProperty("--my", y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [ok]);

  return (
    <div ref={ref} className={className} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", ["--mx" as string]: 0, ["--my" as string]: 0, ...style }}>
      <style>{floatingIconsCss}</style>
      {items.map((f, i) => {
        const size = Math.round(44 + f.depth * 22);
        const shift = lean * (0.25 + f.depth);
        return (
          <div key={f.key} style={{ position: "absolute", left: `${f.x}%`, top: `${f.y}%`, transform: `translate(-50%, -50%) translate3d(calc(var(--mx) * ${shift}px), calc(var(--my) * ${shift}px), 0)`, zIndex: Math.round(f.depth * 10), filter: f.depth < 0.35 ? `blur(${((0.35 - f.depth) * 4).toFixed(1)}px)` : undefined, opacity: 0.55 + f.depth * 0.45 }}>
            <div className="gc-float-bob" style={{ ["--dur" as string]: `${7 + (i % 4) * 1.6}s`, ["--delay" as string]: `${-i * 1.1}s`, ["--r0" as string]: `${(i % 2 ? -1 : 1) * 3}deg`, ["--r1" as string]: `${(i % 2 ? 1 : -1) * 2}deg` }}>
              <div className="gc-float-tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.28), background: tile.bg, border: `1px solid ${tile.border}`, boxShadow: tile.shadow, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "auto" }} title={f.label}>
                {f.node}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
