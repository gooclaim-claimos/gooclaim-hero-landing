import { useId, useRef, useState, type PointerEvent as ReactPointerEvent, type CSSProperties, type ReactNode } from "react";

/**
 * Before / after: two layers in the same box, a handle the visitor drags to
 * reveal one over the other. The handle is a real range input stretched over
 * the box, so mouse, touch and keyboard (arrow keys) all work with no custom
 * gesture code, and a screen reader hears "Compare, 50%".
 *
 * Both layers sit in one grid cell, so the box is as tall as the taller one
 * and nothing is cut off on a phone.
 */
export const beforeAfterCss =
  `.gc-ba-range{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;z-index:3;touch-action:pan-y}` +
  `@media (max-width:480px){.gc-ba-tag{top:10px!important;letter-spacing:.02em!important;padding:4px 8px!important}.gc-ba-tag-l{left:10px!important}.gc-ba-tag-r{right:10px!important}}` +
  `.gc-ba-range:focus-visible + .gc-ba-handle .gc-ba-knob{outline:3px solid var(--gc-ba-focus,#60A5FA);outline-offset:3px}`;

/** How far the box follows a drag past its edge: less and less, never more than 14px. */
const GIVE = 14;
const give = (past: number) => Math.sign(past) * GIVE * (1 - 1 / (Math.abs(past) / 40 + 1));

interface Props {
  before: ReactNode;
  after: ReactNode;
  beforeLabel: string;
  afterLabel: string;
  /** Start position, 0–100: how much of the "before" layer shows. */
  start?: number;
  style?: CSSProperties;
  knob: { bg: string; fg: string; line: string; focus: string; shadow: string };
}

export default function BeforeAfter({ before, after, beforeLabel, afterLabel, start = 50, style, knob }: Props) {
  const [pos, setPos] = useState(start);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);

  // Dragged past an end, the box gives a little and springs back: the end is felt, not hit.
  const onPointerDown = (down: ReactPointerEvent) => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { left, right } = el.getBoundingClientRect();
    const move = (e: PointerEvent) => {
      if (e.pointerId !== down.pointerId) return;
      const past = e.clientX < left ? e.clientX - left : e.clientX > right ? e.clientX - right : 0;
      el.style.transition = "none";
      el.style.transform = past ? `translateX(${give(past)}px)` : "";
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== down.pointerId) return;
      el.style.transition = "transform .5s cubic-bezier(.34,1.56,.64,1)";
      el.style.transform = "";
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };
  const tag: CSSProperties = { position: "absolute", top: 16, zIndex: 2, padding: "6px 12px", borderRadius: 999, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 500, letterSpacing: ".08em", pointerEvents: "none", background: knob.bg, color: knob.fg, transition: "opacity .2s" };

  return (
    <div ref={box} onPointerDown={onPointerDown} style={{ position: "relative", display: "grid", overflow: "hidden", userSelect: "none", ["--gc-ba-focus" as string]: knob.focus, ...style }}>
      <style>{beforeAfterCss}</style>
      <div style={{ gridArea: "1 / 1" }} aria-hidden={pos < 3}>
        {after}
      </div>
      <div style={{ gridArea: "1 / 1", clipPath: `inset(0 ${100 - pos}% 0 0)`, zIndex: 1 }} aria-hidden={pos > 97}>
        {before}
      </div>
      <span className="gc-ba-tag gc-ba-tag-l" style={{ ...tag, left: 16, opacity: pos > 18 ? 1 : 0 }}>{beforeLabel}</span>
      <span className="gc-ba-tag gc-ba-tag-r" style={{ ...tag, right: 16, opacity: pos < 82 ? 1 : 0 }}>{afterLabel}</span>
      <label htmlFor={id} style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        Compare {beforeLabel.toLowerCase()} and {afterLabel.toLowerCase()}
      </label>
      <input id={id} className="gc-ba-range" type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-valuetext={`${pos}% ${beforeLabel.toLowerCase()}`} />
      <div className="gc-ba-handle" aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, left: `${pos}%`, width: 0, zIndex: 2, pointerEvents: "none" }}>
        <span style={{ position: "absolute", top: 0, bottom: 0, left: -1, width: 2, background: knob.line }} />
        <span className="gc-ba-knob" style={{ position: "absolute", top: "50%", left: -22, width: 44, height: 44, marginTop: -22, borderRadius: 999, background: knob.bg, color: knob.fg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: knob.shadow }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </div>
  );
}
