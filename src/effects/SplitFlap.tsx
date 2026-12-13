import { useEffect, useState, type CSSProperties } from "react";

/**
 * Split-flap text: an airport-board word. When `text` changes, every cell
 * riffles through a few letters and lands on the new one, left to right.
 *
 * - The prerendered HTML shows the real text (no empty board before scripts).
 * - Screen readers read `text` once, from the label; the cells are hidden.
 * - With `still` (reduced motion, or the caller's choice) the word just swaps.
 */
const RIFFLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ·";
const STEP_MS = 33; // about 30 letters a second, so the riffle reads as motion

export const splitFlapCss =
  `@keyframes gcFlap{0%{transform:perspective(160px) rotateX(0)}50%{transform:perspective(160px) rotateX(-90deg)}51%{transform:perspective(160px) rotateX(90deg)}100%{transform:perspective(160px) rotateX(0)}}` +
  `.gc-flap-cell{position:relative;display:inline-flex;align-items:center;justify-content:center;overflow:hidden}` +
  `.gc-flap-cell::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:var(--gc-flap-seam,rgba(0,0,0,.18))}` +
  `.gc-flap-turn{animation:gcFlap 132ms linear infinite}` +
  `@media (prefers-reduced-motion:reduce){.gc-flap-turn{animation:none}}`;

interface Props {
  text: string;
  /** Cells on the board; shorter text is padded with blanks. */
  cells: number;
  still?: boolean;
  cellStyle?: CSSProperties;
  style?: CSSProperties;
}

function pad(text: string, cells: number): string[] {
  return text.toUpperCase().slice(0, cells).padEnd(cells, " ").split("");
}

export default function SplitFlap({ text, cells, still = false, cellStyle, style }: Props) {
  const [shown, setShown] = useState(() => pad(text, cells));
  const [turning, setTurning] = useState<boolean[]>(() => Array(cells).fill(false));

  useEffect(() => {
    const target = pad(text, cells);
    const rest = () => {
      setShown(target);
      setTurning(Array(cells).fill(false));
    };
    if (still) {
      rest();
      return;
    }
    // Each cell starts a beat after its left neighbour and lands after `riffles` letters.
    const riffles = target.map((ch, i) => (ch === " " ? 3 : 9 + (i % 3) * 3));
    const start = performance.now();
    let raf = 0;
    let last = -1;
    const frame = (now: number) => {
      const tick = Math.floor((now - start) / STEP_MS);
      if (tick !== last) {
        last = tick;
        const at = target.map((_, i) => tick - i);
        if (at.every((s, i) => s >= riffles[i])) {
          rest();
          return;
        }
        setShown((prev) => prev.map((ch, i) => (at[i] < 0 ? ch : at[i] >= riffles[i] ? target[i] : RIFFLE[(i * 7 + at[i] * 5) % RIFFLE.length])));
        setTurning(at.map((s, i) => s >= 0 && s < riffles[i]));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [text, cells, still]);

  return (
    <span role="text" aria-label={text} style={{ display: "inline-flex", gap: 2, ...style }}>
      {shown.map((ch, i) => (
        <span key={i} aria-hidden="true" className={`gc-flap-cell${turning[i] ? " gc-flap-turn" : ""}`} style={cellStyle}>
          {ch === " " ? " " : ch}
        </span>
      ))}
    </span>
  );
}
