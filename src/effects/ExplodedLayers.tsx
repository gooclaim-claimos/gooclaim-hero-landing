import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useMotionOk } from "./useMotionOk";

/**
 * Exploded view with a trace: a stack of tilted layers lifts apart as the
 * visitor scrolls, then one request — a glowing packet — travels through it,
 * step by step. The layer it reaches lifts and lights up and shows what it
 * does there; the step list beside it opens that step in words. Native scroll
 * only: the stage pins while its section passes, and a click on a step
 * scrolls to it.
 *
 * Phones and reduced motion get the static version: the same steps as a
 * timeline, in order, each tagged with the layer it happens in.
 */
export interface LayerState {
  /** The packet is at this layer now. */
  active: boolean;
  /** Whether the step with this key has been reached (now or before). */
  seen: (step: string) => boolean;
}

export interface Layer {
  key: string;
  label: string;
  tint: string;
  body: (s: LayerState) => ReactNode;
}

export interface Step {
  key: string;
  /** Index of the layer the packet is at during this step. */
  layer: number;
  title: string;
  /** A small, readable card shown under the step while it is the current one. */
  detail: ReactNode;
}

interface Props {
  layers: Layer[];
  steps: Step[];
  plane: { bg: string; border: string; shadow: string; text: string; text2: string; text3: string; packet: string; done: string };
  /** Space above the pinned stage (the sticky header). */
  top?: number;
}

const mono = "'JetBrains Mono', monospace";
const GAP = 150;
// Scroll share: the stack opens over the first part, the trace runs over the rest.
const OPEN_END = 0.12;
const TRACE_START = 0.14;
const TRACE_END = 0.97;

const stepAt = (p: number, n: number) => (p < TRACE_START ? -1 : Math.min(n - 1, Math.floor(((p - TRACE_START) / (TRACE_END - TRACE_START)) * n)));
const centreOf = (k: number, n: number) => TRACE_START + ((k + 0.5) / n) * (TRACE_END - TRACE_START);
const layerZ = (i: number, n: number) => (n - 1 - i) * GAP;

export const explodedCss =
  `@keyframes gcPacketPulse{0%,100%{box-shadow:0 0 0 6px var(--gc-pk-halo),0 0 24px var(--gc-pk)}50%{box-shadow:0 0 0 12px var(--gc-pk-halo),0 0 40px var(--gc-pk)}}` +
  `.gc-packet{animation:gcPacketPulse 1.6s ease-in-out infinite}` +
  `.gc-xl-lift{transition:transform .6s cubic-bezier(.16,1,.3,1),opacity .4s,box-shadow .4s}` +
  `.gc-xl-step{transition:background .3s,border-color .3s}` +
  `.gc-xl-step:hover{background:var(--gc-xl-hover)}` +
  `@keyframes gcXlIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}` +
  `.gc-xl-in{animation:gcXlIn .45s cubic-bezier(.16,1,.3,1) both}` +
  `@media (prefers-reduced-motion:reduce){.gc-packet,.gc-xl-in{animation:none}.gc-xl-lift{transition:none}}`;

function Plane({ layer, i, n, p, plane, state, above }: { layer: Layer; i: number; n: number; p: MotionValue<number>; plane: Props["plane"]; state: LayerState; above: boolean }) {
  // Top layer rises most; the bottom one stays put. Closed: 14px apart. Open: GAP.
  const z = useTransform(p, [0.02, OPEN_END], [(n - 1 - i) * 14, layerZ(i, n)]);
  const { active } = state;
  return (
    <motion.div style={{ position: "absolute", inset: 0, z, transformStyle: "preserve-3d" }}>
      <div
        className="gc-xl-lift"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 26,
          padding: 22,
          overflow: "hidden",
          transform: `translateZ(${active ? 34 : 0}px)`,
          // X-ray: layers above the one the packet is at fade, so it shows through.
          opacity: above ? 0.32 : 1,
          background: `color-mix(in srgb, ${plane.bg} ${active ? 94 : 78}%, transparent)`,
          backdropFilter: above ? "none" : "blur(6px)",
          WebkitBackdropFilter: above ? "none" : "blur(6px)",
          border: `1px solid ${active ? layer.tint : plane.border}`,
          boxShadow: active ? `0 0 0 1px ${layer.tint}, 0 30px 80px color-mix(in srgb, ${layer.tint} 35%, transparent)` : plane.shadow,
        }}
      >
        <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: ".1em", color: layer.tint }}>
          {String(i + 1).padStart(2, "0")} · {layer.label.toUpperCase()}
        </div>
        <div style={{ marginTop: 14, opacity: active ? 1 : 0.6, transition: "opacity .4s" }}>{layer.body(state)}</div>
      </div>
    </motion.div>
  );
}

/** The travelling request: a glowing dot that always faces the viewer, plus the beam it runs along. */
function Trace({ p, steps, n, colour }: { p: MotionValue<number>; steps: Step[]; n: number; colour: string }) {
  const at = steps.map((_, k) => centreOf(k, steps.length));
  const zs = steps.map((s) => layerZ(s.layer, n));
  const z = useTransform(p, [TRACE_START, ...at], [layerZ(0, n), ...zs]);
  const shown = useTransform(p, [OPEN_END, TRACE_START], [0, 1]);
  const beam = useTransform(p, [0.02, OPEN_END], [(n - 1) * 14, layerZ(0, n)]);
  // Undo the stage's tilt so the dot is a round dot, not an ellipse.
  const transform = useMotionTemplate`translate(-50%, -50%) translateZ(${z}px) translateZ(40px) rotateZ(38deg) rotateX(-56deg)`;
  return (
    <>
      <motion.div aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", width: 2, marginLeft: -1, height: beam, transformOrigin: "top center", transform: "rotateX(90deg)", background: `linear-gradient(to bottom, color-mix(in srgb, ${colour} 55%, transparent), color-mix(in srgb, ${colour} 10%, transparent))`, opacity: shown }} />
      <motion.div aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", transform, opacity: shown }}>
        <span className="gc-packet" style={{ display: "block", width: 22, height: 22, borderRadius: 99, background: `radial-gradient(circle at 35% 35%, #fff, ${colour} 60%)`, ["--gc-pk" as string]: colour, ["--gc-pk-halo" as string]: `color-mix(in srgb, ${colour} 22%, transparent)` }} />
      </motion.div>
    </>
  );
}

function Steps({ steps, current, onPick, plane }: { steps: Step[]; current: number; onPick?: (k: number) => void; plane: Props["plane"] }) {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6, ["--gc-xl-hover" as string]: `color-mix(in srgb, ${plane.text} 5%, transparent)` }}>
      {steps.map((s, k) => {
        const state = k < current ? "done" : k === current ? "now" : "next";
        return (
          <li key={s.key}>
            <button
              type="button"
              className="gc-xl-step"
              onClick={onPick ? () => onPick(k) : undefined}
              disabled={!onPick}
              aria-current={state === "now" ? "step" : undefined}
              style={{ width: "100%", textAlign: "left", display: "flex", gap: 14, alignItems: "flex-start", padding: "12px 14px", borderRadius: 16, border: `1px solid ${state === "now" ? plane.border : "transparent"}`, background: state === "now" ? plane.bg : "transparent", color: plane.text, cursor: onPick ? "pointer" : "default", font: "inherit" }}
            >
              <span style={{ flex: "none", marginTop: 1, width: 24, height: 24, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 11, fontWeight: 600, background: state === "done" ? plane.done : state === "now" ? plane.packet : "transparent", color: state === "next" ? plane.text3 : "#fff", border: state === "next" ? `1px solid ${plane.border}` : "none", transition: "background .3s" }}>
                {state === "done" ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  k + 1
                )}
              </span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: "block", fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em", color: state === "next" ? plane.text3 : plane.text, transition: "color .3s" }}>{s.title}</span>
                {state === "now" && (
                  <span key={s.key} className="gc-xl-in" style={{ display: "block", marginTop: 10 }}>
                    {s.detail}
                  </span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default function ExplodedLayers({ layers, steps, plane, top = 72 }: Props) {
  const ok = useMotionOk({ minWidth: 1024 });
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [current, setCurrent] = useState(-1);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const k = stepAt(p, steps.length);
    if (k !== current) setCurrent(k);
  });

  if (!ok) {
    // Phones and reduced motion: the same trace as a timeline, in order, each step tagged with its layer.
    return (
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12 }}>
        {steps.map((s, k) => {
          const l = layers[s.layer];
          return (
            <li key={s.key} style={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 12 }}>
              <span style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ width: 26, height: 26, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 11, fontWeight: 600, background: plane.packet, color: "#fff" }}>{k + 1}</span>
                {k < steps.length - 1 && <span style={{ flex: 1, width: 2, marginTop: 4, background: plane.border }} />}
              </span>
              <div style={{ borderRadius: 18, background: plane.bg, border: `1px solid ${plane.border}`, padding: 16 }}>
                <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: ".1em", color: l.tint }}>{l.label.toUpperCase()}</div>
                <div style={{ marginTop: 6, fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em" }}>{s.title}</div>
                <div style={{ marginTop: 10 }}>{s.detail}</div>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  const reached = new Set(steps.slice(0, current + 1).map((s) => s.key));
  const activeLayer = current >= 0 ? steps[current].layer : -1;
  const pick = (k: number) => {
    const el = ref.current;
    if (!el) return;
    const travel = el.offsetHeight - (window.innerHeight - top);
    const startY = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: startY + centreOf(k, steps.length) * travel, behavior: "smooth" });
  };

  const stage: CSSProperties = { position: "relative", width: 460, height: 250, transformStyle: "preserve-3d", transform: "rotateX(56deg) rotateZ(-38deg)" };
  return (
    <div ref={ref} style={{ position: "relative", height: `${110 + steps.length * 45}vh` }}>
      <style>{explodedCss}</style>
      <div style={{ position: "sticky", top, height: `calc(100vh - ${top}px)`, display: "grid", gridTemplateColumns: "1.1fr 1fr", alignItems: "center", gap: 40 }}>
        <div style={{ perspective: 1800, display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
          <div style={{ ...stage, marginTop: 300 }}>
            {[...layers].reverse().map((l) => {
              const i = layers.indexOf(l);
              return <Plane key={l.key} layer={l} i={i} n={layers.length} p={scrollYProgress} plane={plane} state={{ active: i === activeLayer, seen: (k) => reached.has(k) }} above={i < activeLayer} />;
            })}
            <Trace p={scrollYProgress} steps={steps} n={layers.length} colour={plane.packet} />
          </div>
        </div>
        <Steps steps={steps} current={current} onPick={pick} plane={plane} />
      </div>
    </div>
  );
}
