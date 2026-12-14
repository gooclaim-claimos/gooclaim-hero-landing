// Gooclaim Design System · CallOrb. Change it there first, then run scripts/sync.py.
import type { ReactNode } from "react";
import VoiceBars from "../VoiceBars/VoiceBars";

/**
 * The orb of a live voice call: blue while the agent speaks, green while it listens,
 * amber while it connects. During the call the bars follow the real voices (VoiceBars);
 * at any other time it shows `mark`.
 *
 * Decoration for a screen reader: say the state in words beside it.
 */
export type CallState = "idle" | "connecting" | "speaking" | "listening" | "ended";

interface Props {
  state: CallState;
  /** How loud each side is now, 0 to 1, read every frame (see VoiceBars). */
  voices: { agent: () => number; caller: () => number };
  /** Shown when nobody is on the line: the Gooclaim mark, or a phone icon when the orb is the button. */
  mark: ReactNode;
  /** Across, in px. */
  size?: number;
}

/** Dark enough in the middle for the white bars to be seen (3:1). */
const REST = { core: "radial-gradient(circle at 30% 25%, #C7D2FE 0%, #2563EB 42%, #0E7490 100%)", light: "37,99,235" };
const LOOK: Record<CallState, { core: string; light: string }> = {
  idle: REST,
  ended: REST,
  connecting: { core: "radial-gradient(circle at 30% 25%, #FDE68A 0%, #F59E0B 45%, #92400E 100%)", light: "245,158,11" },
  speaking: { core: "radial-gradient(circle at 30% 25%, #93C5FD 0%, #2563EB 28%, #1E3A8A 100%)", light: "37,99,235" },
  listening: { core: "radial-gradient(circle at 30% 25%, #6EE7B7 0%, #047857 28%, #064E3B 100%)", light: "16,185,129" },
};

const CSS =
  "@keyframes gdsOrbBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}" +
  "@keyframes gdsOrbRing{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.55);opacity:0}}" +
  ".gds-orb-core{animation:gdsOrbBreathe 3.6s ease-in-out infinite;transition:background .6s,box-shadow .6s}" +
  ".gds-orb-ring{animation:gdsOrbRing 2.2s ease-out infinite}" +
  "@media (prefers-reduced-motion:reduce){.gds-orb-core{animation:none;transition:none}.gds-orb-ring{display:none}}";

export default function CallOrb({ state, voices, mark, size = 196 }: Props) {
  const talking = state === "speaking" || state === "listening";
  const onCall = talking || state === "connecting";
  const { core, light } = LOOK[state];
  const round = { position: "absolute", inset: 0, borderRadius: 999 } as const;
  const bar = Math.max(3, Math.round(size * 0.0255));
  return (
    <span aria-hidden="true" style={{ position: "relative", display: "inline-flex", flex: "none", width: size, height: size }}>
      <style>{CSS}</style>
      {talking && [0, -1.1].map((delay) => <span key={delay} className="gds-orb-ring" style={{ ...round, border: `1.5px solid rgba(${light},.6)`, animationDelay: `${delay}s` }} />)}
      <span className="gds-orb-core" style={{ ...round, display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF", background: core, boxShadow: `0 ${Math.round(size * 0.153)}px ${Math.round(size * 0.41)}px rgba(${light},${onCall ? ".45" : ".28"}), inset 0 -${Math.round(size * 0.05)}px ${Math.round(size * 0.153)}px rgba(0,0,0,.18)` }}>
        {/* The shine steps back while the bars are on it. */}
        <span style={{ ...round, background: "radial-gradient(60% 50% at 32% 24%, rgba(255,255,255,.55) 0%, rgba(255,255,255,0) 70%)", opacity: talking ? 0.35 : 1, transition: "opacity .6s" }} />
        <span style={{ position: "relative", display: "flex" }}>
          {talking ? <VoiceBars voices={voices} showing={state === "speaking" ? "agent" : "caller"} height={Math.round(size * 0.286)} width={bar} gap={bar} /> : mark}
        </span>
      </span>
    </span>
  );
}
