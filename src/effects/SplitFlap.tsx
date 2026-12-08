import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Split-flap text: an airport-board word. When `text` changes, every cell
 * riffles through a few letters and lands on the new one, left to right.
 *
 * - The prerendered HTML shows the real text (no empty board before scripts).
 * - Screen readers read `text` once, from the label; the cells are hidden.
 * - With `still` (reduced motion, or the caller's choice) the word just swaps.
 */
const RIFFLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ·";
const STEP_MS = 55;

export const splitFlapCss =
  `@keyframes gcFlap{0%{transform:perspective(160px) rotateX(0)}50%{transform:perspective(160px) rotateX(-90deg)}51%{transform:perspective(160px) rotateX(90deg)}100%{transform:perspective(160px) rotateX(0)}}` +
  `.gc-flap-cell{position:relative;display:inline-flex;align-items:center;justify-content:center;overflow:hidden}` +
  `.gc-flap-cell::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:var(--gc-flap-seam,rgba(0,0,0,.18))}` +
  `.gc-flap-turn{animation:gcFlap ${STEP_MS * 2}ms linear}` +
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
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const target = pad(text, cells);
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
    if (still) {
      setShown(target);
      return;
    }
    target.forEach((ch, i) => {
      // Each cell starts a beat after its left neighbour and riffles a few letters.
      const riffles = ch === " " ? 1 : 3 + (i % 3);
      for (let s = 0; s <= riffles; s++) {
        const at = i * 35 + s * STEP_MS * 2;
        timers.current.push(
          window.setTimeout(() => {
            const next = s === riffles ? ch : RIFFLE[(i * 7 + s * 5) % RIFFLE.length];
            setShown((prev) => (prev[i] === next ? prev : Object.assign([...prev], { [i]: next })));
            setTurning((prev) => Object.assign([...prev], { [i]: s < riffles }));
          }, at),
        );
      }
    });
    return () => {
      for (const id of timers.current) window.clearTimeout(id);
    };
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
