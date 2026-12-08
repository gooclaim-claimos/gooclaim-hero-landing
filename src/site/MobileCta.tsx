import { useEffect, useState } from "react";
import { openWaitlist } from "@/lib/waitlist";

/**
 * Phones only: a "Book a walkthrough" bar pinned to the bottom of the screen
 * once the hero's own buttons have scrolled away, and gone again when the
 * page's closing walkthrough section comes into view (so it never sits on top
 * of the same button, or the footer).
 *
 * `heroId` / `endId` are the ids of those two sections.
 */
export const mobileCtaCss =
  `.gc-mcta{display:none}` +
  `@media (max-width:860px){.gc-mcta{display:flex;position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:40;transition:transform .35s cubic-bezier(.16,1,.3,1),opacity .35s}` +
  `.gc-mcta[data-on="false"]{transform:translateY(140%);opacity:0;pointer-events:none}}` +
  `@media (prefers-reduced-motion:reduce){.gc-mcta{transition:none}}`;

export default function MobileCta({ heroId, endId, colors }: { heroId: string; endId: string; colors: { bg: string; text: string; shadow: string } }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const hero = document.getElementById(heroId)?.getBoundingClientRect();
      const end = document.getElementById(endId)?.getBoundingClientRect();
      setOn(!!hero && hero.bottom < 80 && (!end || end.top > window.innerHeight));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [heroId, endId]);

  return (
    <div className="gc-mcta" data-on={on} aria-hidden={!on}>
      <style>{mobileCtaCss}</style>
      <button
        type="button"
        tabIndex={on ? 0 : -1}
        onClick={() => openWaitlist("home-mobile-bar")}
        style={{ flex: 1, height: 52, borderRadius: 999, border: "none", background: colors.bg, color: colors.text, fontSize: 16, fontWeight: 600, boxShadow: colors.shadow }}
      >
        Book a walkthrough →
      </button>
    </div>
  );
}
