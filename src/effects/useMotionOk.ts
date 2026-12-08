import { useEffect, useState } from "react";

/**
 * Whether this visitor gets the moving version of an effect.
 *
 * `false` on the server and on the first browser render, so the prerendered
 * HTML and hydration always agree and everyone first sees the static version.
 * After mount it turns `true` only when the visitor has not asked for reduced
 * motion and, if `finePointer` is set, uses a mouse or trackpad (a phone gets
 * the static version of cursor effects).
 */
export function useMotionOk({ finePointer = false, minWidth = 0 }: { finePointer?: boolean; minWidth?: number } = {}): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(pointer: fine)");
    const wide = window.matchMedia(`(min-width: ${minWidth}px)`);
    const read = () => setOk(!still.matches && (!finePointer || fine.matches) && wide.matches);
    read();
    const all = [still, fine, wide];
    for (const q of all) q.addEventListener("change", read);
    return () => {
      for (const q of all) q.removeEventListener("change", read);
    };
  }, [finePointer, minWidth]);
  return ok;
}

/** Whether the element is on screen (or within `rootMargin` of it). */
export function useOnScreen(el: HTMLElement | null, rootMargin = "0px"): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [el, rootMargin]);
  return on;
}
