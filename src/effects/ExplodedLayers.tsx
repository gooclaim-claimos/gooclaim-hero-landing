import { useState, type CSSProperties, type ReactNode } from "react";
import { useOnScreen } from "./useMotionOk";

/**
 * Exploded view, isometric: a stack of slabs that opens when it comes into
 * view, with a light running down through them without a pause. Each slab
 * glows softly in its own colour as the light passes, and its line of text
 * beside it lights up with it — one continuous flow, no steps to jump between.
 *
 * Readability first: the slabs carry only upright icons; every word sits flat
 * beside its slab, joined by a thin line. The projection is parallel (no
 * perspective), so nothing shrinks or tilts out of shape.
 *
 * All motion is CSS, timed from one cycle, so it stays smooth and runs no
 * script. Reduced motion: the stack stands open and still.
 */
export interface Layer {
  key: string;
  /** Small caps label, e.g. "Gooclaim OS". */
  label: string;
  /** What happens at this layer, in one short line. */
  title: string;
  text: string;
  tags?: string[];
  tint: string;
  /** Upright icons that stand on the slab. */
  icons: ReactNode;
}

interface Props {
  layers: Layer[];
  colours: { slab: string; edge: string; border: string; text: string; text2: string; tagBg: string; light: string; shadow: string };
}

const mono = "'JetBrains Mono', monospace";
const CYCLE = 9; // seconds for the light to travel the whole stack and start again
// When (as a share of the cycle) the light reaches layer i; it ends at 76%.
const at = (i: number, n: number) => 0.04 + (i / Math.max(1, n - 1)) * 0.72;

export const isoCss =
  `.gc-iso{--row:168px;--slab:236px;--colw:380px}` +
  `.gc-iso[data-open="false"]{--row:40px}` +
  `.gc-iso-row,.gc-iso-stream,.gc-iso-box{transition:transform 1.1s cubic-bezier(.16,1,.3,1),height 1.1s cubic-bezier(.16,1,.3,1)}` +
  `.gc-iso-label{transition:opacity .8s ease .35s,transform .8s cubic-bezier(.16,1,.3,1) .35s}` +
  `.gc-iso[data-open="false"] .gc-iso-label{opacity:0;transform:translateX(-12px)}` +
  // The slab: a square in parallel projection; the coloured copy below gives it thickness.
  `.gc-iso-slab{position:absolute;left:50%;top:50%;width:var(--slab);height:var(--slab);border-radius:22px;transform:translate(-50%,-50%) rotateX(60deg) rotateZ(45deg)}` +
  `@keyframes gcIsoGlow{0%,100%{opacity:0}5%,18%{opacity:1}30%{opacity:0}}` +
  `@keyframes gcIsoDot{0%{transform:translate(-50%,0);opacity:0}3%{opacity:1}76%{transform:translate(-50%,var(--travel));opacity:1}84%,100%{transform:translate(-50%,var(--travel));opacity:0}}` +
  `@keyframes gcIsoBob{0%,100%{transform:translate(-50%,-64%)}50%{transform:translate(-50%,-74%)}}` +
  `.gc-iso-glow{animation:gcIsoGlow ${CYCLE}s cubic-bezier(.45,0,.55,1) infinite both}` +
  `.gc-iso-dot{animation:gcIsoDot ${CYCLE}s linear infinite both}` +
  `.gc-iso-icons{animation:gcIsoBob 5s ease-in-out infinite}` +
  `.gc-iso[data-open="false"] .gc-iso-glow,.gc-iso[data-open="false"] .gc-iso-dot{animation-play-state:paused;visibility:hidden}` +
  // Phones: the rows sit one under the other in normal flow (text of any length fits); the slabs still glow in turn.
  `@media (max-width:860px){.gc-iso{--slab:96px;--colw:118px}.gc-iso-lead,.gc-iso-stream{display:none}.gc-iso-box{height:auto!important}.gc-iso-row{position:relative!important;transform:none!important;height:auto!important;margin-bottom:18px}.gc-iso-row>div{align-items:start!important}.gc-iso-row>div>div:first-child{height:104px!important}.gc-iso[data-open="false"] .gc-iso-label{opacity:1;transform:none}.gc-iso-icons{gap:4px!important}.gc-iso-icons>span{width:32px!important;height:32px!important;border-radius:10px!important}.gc-iso-icons img,.gc-iso-icons svg{width:18px!important;height:18px!important}}` +
  `@media (prefers-reduced-motion:reduce){.gc-iso,.gc-iso[data-open="false"]{--row:168px}.gc-iso-glow,.gc-iso-dot,.gc-iso-icons{animation:none!important}.gc-iso-dot,.gc-iso-glow{visibility:hidden}.gc-iso-row,.gc-iso-label,.gc-iso-stream,.gc-iso-box{transition:none}.gc-iso .gc-iso-label{opacity:1;transform:none}}`;

export default function ExplodedLayers({ layers, colours }: Props) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const seen = useOnScreen(box, "0px 0px -20% 0px");
  // Opens the first time it is seen and stays open.
  const [open, setOpen] = useState(false);
  if (seen && !open) setOpen(true);
  const n = layers.length;
  const vars = { ["--travel" as string]: `calc(var(--row) * ${n - 1})` } as CSSProperties;

  return (
    <div ref={setBox} className="gc-iso" data-open={open} style={{ ...vars, position: "relative" }}>
      <style>{isoCss}</style>
      <div className="gc-iso-box" style={{ position: "relative", height: `calc(var(--row) * ${n - 1} + var(--slab) * 0.95)` }}>
        {/* The light: no drawn line, just a glowing dot that runs down through the slab centres. */}
        <div aria-hidden="true" className="gc-iso-stream" style={{ position: "absolute", left: "calc(var(--colw) / 2)", top: "calc(var(--slab) * 0.475)", width: 2, marginLeft: -1, height: `calc(var(--row) * ${n - 1})`, zIndex: n + 1 }}>
          <span className="gc-iso-dot" style={{ position: "absolute", left: "50%", top: -9, width: 18, height: 18, borderRadius: 99, background: `radial-gradient(circle at 35% 35%, #fff, ${colours.light} 60%)`, boxShadow: `0 0 0 6px color-mix(in srgb, ${colours.light} 22%, transparent), 0 0 28px ${colours.light}` }} />
        </div>
        {layers.map((l, i) => {
          const delay = `${(at(i, n) - 0.05) * CYCLE}s`;
          return (
            <div key={l.key} className="gc-iso-row" style={{ position: "absolute", left: 0, right: 0, top: 0, height: "calc(var(--slab) * 0.95)", transform: `translateY(calc(var(--row) * ${i}))`, zIndex: n - i }}>
              <div style={{ display: "grid", gridTemplateColumns: "var(--colw) 1fr", alignItems: "center", height: "100%" }}>
                <div style={{ position: "relative", height: "100%" }}>
                  {/* Thickness, face, and the glow that comes and goes with the light. */}
                  <span aria-hidden="true" className="gc-iso-slab" style={{ marginTop: 9, background: colours.edge }} />
                  <span aria-hidden="true" className="gc-iso-slab" style={{ background: colours.slab, border: `1px solid ${colours.border}`, boxShadow: colours.shadow }} />
                  <span aria-hidden="true" className="gc-iso-slab gc-iso-glow" style={{ border: `1.5px solid ${l.tint}`, background: `color-mix(in srgb, ${l.tint} 16%, transparent)`, boxShadow: `0 0 46px color-mix(in srgb, ${l.tint} 55%, transparent)`, animationDelay: delay }} />
                  <div aria-hidden="true" className="gc-iso-icons" style={{ position: "absolute", left: "50%", top: "50%", display: "flex", gap: 8, animationDelay: `${-i * 1.2}s` }}>
                    {l.icons}
                  </div>
                </div>
                <div className="gc-iso-label" style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0 }}>
                  <span aria-hidden="true" className="gc-iso-lead" style={{ flex: "none", width: 44, height: 1, backgroundImage: `linear-gradient(to right, ${colours.border} 50%, transparent 50%)`, backgroundSize: "6px 1px" }} />
                  <div style={{ position: "relative", minWidth: 0, padding: "10px 14px" }}>
                    <span aria-hidden="true" className="gc-iso-glow" style={{ position: "absolute", inset: 0, borderRadius: 14, border: `1px solid color-mix(in srgb, ${l.tint} 60%, transparent)`, background: `color-mix(in srgb, ${l.tint} 7%, transparent)`, animationDelay: delay }} />
                    <div style={{ position: "relative" }}>
                      <div style={{ fontFamily: mono, fontSize: 12, fontWeight: 500, letterSpacing: ".08em", color: l.tint }}>
                        {String(i + 1).padStart(2, "0")} · {l.label.toUpperCase()}
                      </div>
                      <div style={{ marginTop: 4, fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em", color: colours.text }}>{l.title}</div>
                      <div style={{ marginTop: 4, fontSize: 14.5, color: colours.text2, maxWidth: 440 }}>{l.text}</div>
                      {l.tags && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                          {l.tags.map((t) => (
                            <span key={t} style={{ fontFamily: mono, fontSize: 11, fontWeight: 500, letterSpacing: ".06em", padding: "3px 8px", borderRadius: 999, background: colours.tagBg, color: colours.text2 }}>
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
