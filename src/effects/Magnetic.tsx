import { useRef, type ReactNode } from "react";
import { useMotionOk } from "./useMotionOk";

/**
 * Magnetic pull: the wrapped button leans a few pixels toward the cursor and
 * springs back when it leaves. Mouse and trackpad only; touch and reduced
 * motion get a plain button. Never moves far enough to miss a click.
 */
export default function Magnetic({ children, strength = 0.22, max = 8 }: { children: ReactNode; strength?: number; max?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const ok = useMotionOk({ finePointer: true });

  const move = (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!ok || !el) return;
    const r = el.getBoundingClientRect();
    const clamp = (v: number) => Math.max(-max, Math.min(max, v));
    const x = clamp((e.clientX - (r.left + r.width / 2)) * strength);
    const y = clamp((e.clientY - (r.top + r.height / 2)) * strength);
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "translate3d(0, 0, 0)";
  };

  return (
    <span
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ display: "inline-flex", transition: "transform .35s cubic-bezier(.16,1,.3,1)", willChange: ok ? "transform" : undefined }}
    >
      {children}
    </span>
  );
}
