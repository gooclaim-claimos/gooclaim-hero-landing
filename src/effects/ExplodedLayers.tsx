import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMotionOk, useOnScreen } from "./useMotionOk";

/**
 * Exploded view with a trace, on a loop: when the section comes into view the
 * stack of tilted layers opens, then one request — a glowing packet — visits
 * each layer in turn. The layer it reaches lifts, lights up in its colour and
 * shows its work, and the matching step beside it opens in words with a thin
 * bar that fills until the next step. After the last layer the packet carries
 * the answer back to the top, and the loop starts again.
 *
 * One step per layer. Hovering pauses the loop so a step can be read; a click
 * on a step jumps to it. The loop stops while the section is off screen.
 *
 * Phones and reduced motion get the static version: the steps as a timeline,
 * in order, each tagged with the layer it happens in.
 */
export interface LayerState {
  /** The packet is at this layer now. */
  active: boolean;
  /** Whether the step with this key has been reached in this round. */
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
  /** Index of the layer this step happens in. One step per layer, top to bottom. */
  layer: number;
  title: string;
  /** A small, readable card shown under the step while it is the current one. */
  detail: ReactNode;
}

interface Props {
  layers: Layer[];
  steps: Step[];
  /** Key that counts as "seen" while the packet carries the answer back to the top. */
  returnKey?: string;
  plane: { bg: string; border: string; shadow: string; text: string; text2: string; text3: string; packet: string; done: string };
}

const mono = "'JetBrains Mono', monospace";
const GAP = 120;
const STEP_MS = 3400;
const OPEN_MS = 900;
const RETURN_MS = 2200;

// The loop's phases: closed → each step → the answer goes back → start again.
type Phase = { kind: "closed" } | { kind: "step"; k: number } | { kind: "return" };

export const explodedCss =
  `@keyframes gcPacketPulse{0%,100%{box-shadow:0 0 0 6px var(--gc-pk-halo),0 0 24px var(--gc-pk)}50%{box-shadow:0 0 0 12px var(--gc-pk-halo),0 0 44px var(--gc-pk)}}` +
  `.gc-packet{animation:gcPacketPulse 1.6s ease-in-out infinite}` +
  `.gc-xl-plane{transition:transform 1s cubic-bezier(.16,1,.3,1)}` +
  `.gc-xl-lift{transition:transform .6s cubic-bezier(.16,1,.3,1),opacity .5s,box-shadow .5s,border-color .5s,background .5s}` +
  `.gc-xl-packet{transition:transform .9s cubic-bezier(.65,0,.35,1),opacity .4s}` +
  `.gc-xl-step{transition:background .3s,border-color .3s}` +
  `.gc-xl-step:hover{background:var(--gc-xl-hover)}` +
  `@keyframes gcXlIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}` +
  `.gc-xl-in{animation:gcXlIn .45s cubic-bezier(.16,1,.3,1) both}` +
  `@keyframes gcXlFill{from{transform:scaleX(0)}to{transform:scaleX(1)}}` +
  `.gc-xl-fill{transform-origin:left center;animation:gcXlFill linear both}` +
  `.gc-xl[data-paused="true"] .gc-xl-fill{animation-play-state:paused}`;

const layerZ = (i: number, n: number) => (n - 1 - i) * GAP;

function Plane({ layer, i, n, open, state, above }: { layer: Layer; i: number; n: number; open: boolean; state: LayerState; above: boolean }) {
  const { active } = state;
  const z = open ? layerZ(i, n) : (n - 1 - i) * 12;
  return (
    <div className="gc-xl-plane" style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `translateZ(${z}px)` }}>
      <div
        className="gc-xl-lift"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 26,
          padding: 22,
          overflow: "hidden",
          transform: `translateZ(${active ? 30 : 0}px)`,
          // X-ray: layers above the active one fade, so it shows through.
          opacity: above ? 0.3 : 1,
          background: `color-mix(in srgb, var(--gc-xl-bg) ${active ? 96 : 80}%, transparent)`,
          backdropFilter: above ? "none" : "blur(6px)",
          WebkitBackdropFilter: above ? "none" : "blur(6px)",
          border: `1.5px solid ${active ? layer.tint : "var(--gc-xl-border)"}`,
          boxShadow: active ? `0 0 0 4px color-mix(in srgb, ${layer.tint} 18%, transparent), 0 0 60px color-mix(in srgb, ${layer.tint} 45%, transparent)` : "var(--gc-xl-shadow)",
        }}
      >
        <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: ".1em", color: layer.tint }}>
          {String(i + 1).padStart(2, "0")} · {layer.label.toUpperCase()}
        </div>
        <div style={{ marginTop: 14, opacity: active ? 1 : 0.55, transition: "opacity .4s" }}>{layer.body(state)}</div>
      </div>
    </div>
  );
}

/** The travelling request: a glowing dot that always faces the viewer, resting just above the active layer. */
function Packet({ layer, n, shown, colour }: { layer: number; n: number; shown: boolean; colour: string }) {
  const z = layerZ(Math.max(0, layer), n) + 56;
  return (
    <div
      aria-hidden="true"
      className="gc-xl-packet"
      // Undo the stage's tilt so the dot stays round.
      style={{ position: "absolute", left: "50%", top: "50%", opacity: shown ? 1 : 0, transform: `translate(-50%, -50%) translateZ(${z}px) rotateZ(38deg) rotateX(-56deg)` }}
    >
      <span className="gc-packet" style={{ display: "block", width: 22, height: 22, borderRadius: 99, background: `radial-gradient(circle at 35% 35%, #fff, ${colour} 60%)`, ["--gc-pk" as string]: colour, ["--gc-pk-halo" as string]: `color-mix(in srgb, ${colour} 22%, transparent)` }} />
    </div>
  );
}

function Steps({ steps, layers, current, finished, onPick, plane, round }: { steps: Step[]; layers: Layer[]; current: number; finished: boolean; onPick: (k: number) => void; plane: Props["plane"]; round: number }) {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8, ["--gc-xl-hover" as string]: `color-mix(in srgb, ${plane.text} 5%, transparent)` }}>
      {steps.map((s, k) => {
        const tint = layers[s.layer].tint;
        const state = finished || k < current ? "done" : k === current ? "now" : "next";
        return (
          <li key={s.key}>
            <button
              type="button"
              className="gc-xl-step"
              onClick={() => onPick(k)}
              aria-current={state === "now" ? "step" : undefined}
              style={{ position: "relative", overflow: "hidden", width: "100%", textAlign: "left", display: "flex", gap: 14, alignItems: "flex-start", padding: "13px 16px", borderRadius: 16, border: `1px solid ${state === "now" ? tint : "transparent"}`, background: state === "now" ? plane.bg : "transparent", color: plane.text, cursor: "pointer", font: "inherit" }}
            >
              <span style={{ flex: "none", marginTop: 1, width: 24, height: 24, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 11, fontWeight: 600, background: state === "done" ? plane.done : state === "now" ? tint : "transparent", color: state === "next" ? plane.text3 : "#fff", border: state === "next" ? `1px solid ${plane.border}` : "none", transition: "background .3s" }}>
                {state === "done" ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  k + 1
                )}
              </span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: "block", fontFamily: mono, fontSize: 10, letterSpacing: ".1em", color: state === "next" ? plane.text3 : tint }}>{layers[s.layer].label.toUpperCase()}</span>
                <span style={{ display: "block", marginTop: 2, fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em", color: state === "next" ? plane.text3 : plane.text, transition: "color .3s" }}>{s.title}</span>
                {state === "now" && (
                  <span key={`${s.key}-${round}`} className="gc-xl-in" style={{ display: "block", marginTop: 10 }}>
                    {s.detail}
                  </span>
                )}
              </span>
              {state === "now" && <span key={`bar-${s.key}-${round}`} aria-hidden="true" className="gc-xl-fill" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 2, background: tint, animationDuration: `${STEP_MS}ms` }} />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default function ExplodedLayers({ layers, steps, returnKey, plane }: Props) {
  const ok = useMotionOk({ minWidth: 1024 });
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const onScreen = useOnScreen(box, "-15% 0px");
  const [phase, setPhase] = useState<Phase>({ kind: "closed" });
  const [paused, setPaused] = useState(false);
  // Bumped on every new round or jump, so the step card and its bar replay.
  const [round, setRound] = useState(0);
  const timer = useRef<number>(0);

  // The loop: each phase schedules the next. Off screen or paused, it holds still.
  useEffect(() => {
    if (!ok || !onScreen || paused) return;
    const next = (): [Phase, number] => {
      if (phase.kind === "closed") return [{ kind: "step", k: 0 }, OPEN_MS];
      if (phase.kind === "step") return phase.k < steps.length - 1 ? [{ kind: "step", k: phase.k + 1 }, STEP_MS] : [{ kind: "return" }, STEP_MS];
      return [{ kind: "step", k: 0 }, RETURN_MS];
    };
    const [to, wait] = next();
    timer.current = window.setTimeout(() => {
      if (phase.kind === "return") setRound((r) => r + 1);
      setPhase(to);
    }, wait);
    return () => window.clearTimeout(timer.current);
  }, [ok, onScreen, paused, phase, steps.length]);

  // Off screen: close the stack, so it opens again next time it is seen.
  useEffect(() => {
    if (!onScreen) setPhase({ kind: "closed" });
  }, [onScreen]);

  const css = { ["--gc-xl-bg" as string]: plane.bg, ["--gc-xl-border" as string]: plane.border, ["--gc-xl-shadow" as string]: plane.shadow } as CSSProperties;

  if (!ok) {
    // Phones and reduced motion: the same trace as a timeline, in order, each step tagged with its layer.
    return (
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12 }}>
        {steps.map((s, k) => {
          const l = layers[s.layer];
          return (
            <li key={s.key} style={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 12 }}>
              <span style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ width: 26, height: 26, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 11, fontWeight: 600, background: l.tint, color: "#fff" }}>{k + 1}</span>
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

  const current = phase.kind === "step" ? phase.k : phase.kind === "return" ? steps.length : -1;
  const reached = new Set(steps.slice(0, Math.max(0, current + 1)).map((s) => s.key));
  if (phase.kind === "return" && returnKey) reached.add(returnKey);
  const activeLayer = phase.kind === "step" ? steps[phase.k].layer : phase.kind === "return" ? 0 : -1;
  const pick = (k: number) => {
    window.clearTimeout(timer.current);
    setRound((r) => r + 1);
    setPhase({ kind: "step", k });
  };

  const stage: CSSProperties = { position: "relative", width: 460, height: 250, transformStyle: "preserve-3d", transform: "rotateX(56deg) rotateZ(-38deg)" };
  return (
    <div
      ref={setBox}
      className="gc-xl"
      data-paused={paused}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      style={{ ...css, display: "grid", gridTemplateColumns: "1.1fr 1fr", alignItems: "center", gap: 40, minHeight: 660 }}
    >
      <style>{explodedCss}</style>
      <div style={{ perspective: 1800, display: "flex", alignItems: "center", justifyContent: "center", height: 660 }}>
        <div style={{ ...stage, marginTop: 330 }}>
          {[...layers].reverse().map((l) => {
            const i = layers.indexOf(l);
            return <Plane key={l.key} layer={l} i={i} n={layers.length} open={phase.kind !== "closed"} state={{ active: i === activeLayer, seen: (k) => reached.has(k) }} above={i < activeLayer} />;
          })}
          <Packet layer={activeLayer} n={layers.length} shown={activeLayer >= 0} colour={activeLayer >= 0 ? layers[activeLayer].tint : plane.packet} />
        </div>
      </div>
      <div>
        <Steps steps={steps} layers={layers} current={current} finished={phase.kind === "return"} onPick={pick} plane={plane} round={round} />
        <div style={{ marginTop: 14, minHeight: 20, paddingLeft: 16, fontFamily: mono, fontSize: 10.5, letterSpacing: ".1em", color: phase.kind === "return" ? plane.done : plane.text3, transition: "color .3s" }}>
          {phase.kind === "return" ? "ANSWER SENT BACK · CHECKED · ON RECORD" : paused ? "PAUSED · MOVE AWAY TO CONTINUE" : "PLAYS ON ITS OWN · HOVER TO PAUSE"}
        </div>
      </div>
    </div>
  );
}
