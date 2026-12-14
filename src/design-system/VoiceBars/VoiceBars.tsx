// Gooclaim Design System · VoiceBars. Change it there first, then run scripts/sync.py.
import { useEffect, useRef } from "react";
import { createVoiceLevel } from "./voiceLevel";

/**
 * Bars that move with a real voice: the agent's while it speaks, the caller's while it
 * listens, so a caller can see that the microphone hears them. In silence they rest as
 * dots. The sound starts at the middle bar and travels outwards.
 *
 * Drawn straight to the page once a frame, with no React render and no layout: the bars
 * are full height and only clipped. Decoration for a screen reader: the status in words
 * beside it says who is speaking.
 */
interface Props {
  /**
   * Every voice on the call, by name: its loudness now, 0 to 1 (see voiceLevel.ts). All
   * are read every frame, shown or not, so each one's silence stays learned; keep it cheap.
   */
  voices: Record<string, () => number>;
  /** The voice the bars follow now. */
  showing: string;
  /** An odd number, so there is a middle. */
  bars?: number;
  height?: number;
  width?: number;
  gap?: number;
}

/** The sound reaches each next bar this much later. */
const TRAVEL_MS = 45;
/** Each bar away from the middle is this much shorter. */
const TAPER = 0.15;

/** Full height minus what is cut away; never shorter than it is wide, so silence is a dot. */
const clip = (level: number, height: number, width: number) => `inset(${(((height - width) / 2) * (1 - level)).toFixed(2)}px 0 round ${width / 2}px)`;

export default function VoiceBars({ voices, showing, bars = 7, height = 56, width = 5, gap = 5 }: Props) {
  const row = useRef<HTMLSpanElement>(null);
  const now = useRef({ voices, showing });
  now.current = { voices, showing };

  useEffect(() => {
    const els = Array.from(row.current?.children ?? []) as HTMLElement[];
    const middle = (els.length - 1) / 2;
    const size = els.map((_, i) => Math.max(0.2, 1 - Math.abs(i - middle) * TAPER));
    // Asked for less motion: a still shape that reads as a voice, and no loop.
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el, i) => (el.style.clipPath = clip(size[i] * 0.6, height, width)));
      return;
    }
    const meters = new Map<string, ReturnType<typeof createVoiceLevel>>();
    let past: { at: number; level: number }[] = [];
    let last = performance.now();
    let raf = 0;
    const frame = (time: number) => {
      // A tab that was hidden comes back after a long gap; it counts as one slow frame.
      const elapsed = Math.min(time - last, 100);
      last = time;
      let level = 0;
      for (const [name, read] of Object.entries(now.current.voices)) {
        const meter = meters.get(name) ?? createVoiceLevel();
        meters.set(name, meter);
        const heard = meter(read(), elapsed);
        if (name === now.current.showing) level = heard;
      }
      past.unshift({ at: time, level });
      past = past.filter((p) => time - p.at <= TRAVEL_MS * (middle + 1));
      els.forEach((el, i) => {
        const then = time - Math.abs(i - middle) * TRAVEL_MS;
        const heard = past.find((p) => p.at <= then)?.level ?? 0;
        el.style.clipPath = clip(heard * size[i], height, width);
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [bars, height, width]);

  return (
    <span ref={row} aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", gap, height }}>
      {Array.from({ length: bars }, (_, i) => (
        <span key={i} style={{ width, height, background: "currentColor", clipPath: clip(0, height, width) }} />
      ))}
    </span>
  );
}
