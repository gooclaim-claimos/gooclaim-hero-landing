import { useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useMotionOk } from "./useMotionOk";

/**
 * Exploded view: a stack of tilted layers that lifts apart as the visitor
 * scrolls through it, each one named in the legend beside it. Native scroll
 * only — the stack pins in place while its section passes, nothing hijacks
 * the wheel.
 *
 * Phones and reduced motion get the static version: the same layers already
 * apart, flat, one under the other, each with its name.
 */
export interface Layer {
  key: string;
  label: string;
  sub: string;
  tint: string;
  body: ReactNode;
}

interface Props {
  layers: Layer[];
  /** Colours of the plane and its frame. */
  plane: { bg: string; border: string; shadow: string; text2: string; text3: string };
  /** Space above the pinned stack (the sticky header). */
  top?: number;
}

const mono = "'JetBrains Mono', monospace";

function Plane({ layer, i, n, p, plane }: { layer: Layer; i: number; n: number; p: MotionValue<number>; plane: Props["plane"] }) {
  // Top layer rises most; the bottom one stays put. Closed: 14px apart. Open: 150px.
  const from = (n - 1 - i) * 14;
  const to = (n - 1 - i) * 150;
  const z = useTransform(p, [0.08, 0.55], [from, to]);
  const glow = useTransform(p, [0.55 - (n - i) * 0.08, 0.6], [0, 1]);
  return (
    <motion.div style={{ position: "absolute", inset: 0, z, transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: `color-mix(in srgb, ${plane.bg} 80%, transparent)`, backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", border: `1px solid ${plane.border}`, boxShadow: plane.shadow, padding: 22, overflow: "hidden" }}>
        <motion.span style={{ position: "absolute", inset: 0, borderRadius: 26, boxShadow: `inset 0 0 0 1.5px ${layer.tint}`, opacity: glow }} />
        <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: ".1em", color: layer.tint }}>
          {String(i + 1).padStart(2, "0")} · {layer.label.toUpperCase()}
        </div>
        <div style={{ marginTop: 14 }}>{layer.body}</div>
      </div>
    </motion.div>
  );
}

function Legend({ layers, p, plane }: { layers: Layer[]; p: MotionValue<number>; plane: Props["plane"] }) {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 22 }}>
      {layers.map((l, i) => (
        <LegendRow key={l.key} layer={l} i={i} p={p} plane={plane} />
      ))}
    </ol>
  );
}

function LegendRow({ layer, i, p, plane }: { layer: Layer; i: number; p: MotionValue<number>; plane: Props["plane"] }) {
  const opacity = useTransform(p, [0.08 + i * 0.09, 0.18 + i * 0.09], [0.3, 1]);
  return (
    <motion.li style={{ opacity, display: "flex", gap: 14, alignItems: "flex-start" }}>
      <span style={{ flex: "none", marginTop: 6, width: 10, height: 10, borderRadius: 99, background: layer.tint, boxShadow: `0 0 0 5px color-mix(in srgb, ${layer.tint} 18%, transparent)` }} />
      <span>
        <span style={{ display: "block", fontSize: 19, fontWeight: 600, letterSpacing: "-0.02em" }}>
          <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 500, color: plane.text3, marginRight: 10 }}>{String(i + 1).padStart(2, "0")}</span>
          {layer.label}
        </span>
        <span style={{ display: "block", marginTop: 4, fontSize: 15, color: plane.text2, maxWidth: 380 }}>{layer.sub}</span>
      </span>
    </motion.li>
  );
}

export default function ExplodedLayers({ layers, plane, top = 72 }: Props) {
  const ok = useMotionOk({ minWidth: 1024 });
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  if (!ok) {
    return (
      <div style={{ display: "grid", gap: 14 }}>
        {layers.map((l, i) => (
          <div key={l.key} style={{ borderRadius: 22, background: plane.bg, border: `1px solid ${plane.border}`, padding: 20 }}>
            <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: ".1em", color: l.tint }}>
              {String(i + 1).padStart(2, "0")} · {l.label.toUpperCase()}
            </div>
            <div style={{ marginTop: 6, fontSize: 15, color: plane.text2 }}>{l.sub}</div>
            <div style={{ marginTop: 14 }}>{l.body}</div>
          </div>
        ))}
      </div>
    );
  }

  const stage: CSSProperties = { position: "relative", width: 460, height: 250, transformStyle: "preserve-3d", transform: "rotateX(56deg) rotateZ(-38deg)" };
  return (
    <div ref={ref} style={{ position: "relative", height: "230vh" }}>
      <div style={{ position: "sticky", top, height: `calc(100vh - ${top}px)`, display: "grid", gridTemplateColumns: "1.15fr 1fr", alignItems: "center", gap: 48 }}>
        <div style={{ perspective: 1800, display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
          <div style={{ ...stage, marginTop: 200 }}>
            {[...layers].reverse().map((l) => {
              const i = layers.indexOf(l);
              return <Plane key={l.key} layer={l} i={i} n={layers.length} p={scrollYProgress} plane={plane} />;
            })}
          </div>
        </div>
        <Legend layers={layers} p={scrollYProgress} plane={plane} />
      </div>
    </div>
  );
}
