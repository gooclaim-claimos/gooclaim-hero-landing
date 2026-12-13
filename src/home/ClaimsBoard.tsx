import { useEffect, useState, type CSSProperties } from "react";
import { SAMPLE_QUEUE } from "@/data/sampleClaim";
import SplitFlap, { splitFlapCss } from "@/effects/SplitFlap";
import { useMotionOk, useOnScreen } from "@/effects/useMotionOk";
import { mono, t } from "./theme";

/**
 * The hero's claims board: three sample claims whose status flips, airport
 * style, as each one moves a step — with the regulator clock it runs on and
 * what Gooclaim OS did at that step. Statuses are READ from the tenant's claim
 * system (the OS never decides a claim), which the footer says.
 *
 * The clocks are the real ones: IRDAI 1 hour for cashless pre-auth, 3 hours for
 * discharge (2024 master circular), 15 days for a reimbursement claim.
 */
interface Row {
  id: string;
  kind: string;
  clock: string;
  steps: string[];
  did: string[];
}

const ROWS: Row[] = [
  { id: SAMPLE_QUEUE[2], kind: "Cashless pre-auth", clock: "IRDAI 1-hour", steps: ["RECEIVED", "IN REVIEW", "APPROVED"], did: ["Request logged from the hospital", "With the insurer · clock watched", "Hospital told · on the record"] },
  { id: SAMPLE_QUEUE[1], kind: "Discharge", clock: "IRDAI 3-hour", steps: ["DOCS PENDING", "DOCS IN", "APPROVED"], did: ["Discharge summary chased", "Summary in from the hospital", "Member told on WhatsApp"] },
  { id: SAMPLE_QUEUE[0], kind: "Reimbursement", clock: "15-day", steps: ["DOCS PENDING", "DOCS IN", "SETTLED"], did: ["Upload link sent · in Hindi", "Documents complete", "Member told on a voice call"] },
];

const START = [1, 0, 2];
const TICK_MS = 2600;

export const claimsBoardCss =
  splitFlapCss +
  `.gc-board{--gc-flap-seam:${t.border}}` +
  `@keyframes gcBoardPing{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.4);opacity:0}}` +
  `.gc-board-ping{animation:gcBoardPing 1.8s cubic-bezier(.16,1,.3,1) infinite}` +
  // Phones: the step wraps instead of being cut; two lines are always kept, so nothing jumps.
  `@media (max-width:559px){.gc-board-did{display:flex;align-items:center;min-height:2.6em;line-height:1.3;white-space:normal!important}}` +
  `@media (prefers-reduced-motion:reduce){.gc-board-ping{animation:none}}`;

const RING = 2 * Math.PI * 13;

/** A clock ring: how far along the claim is; a check once it is done. Drawn as a
 *  stroke so it glides to the next step (a conic gradient cannot: it jumps). */
function Ring({ part, done }: { part: number; done: boolean }) {
  const c = done ? t.done : t.brand;
  return (
    <span aria-hidden="true" style={{ position: "relative", flex: "none", width: 30, height: 30, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width="30" height="30" viewBox="0 0 30 30" fill="none" strokeWidth="4" style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
        <circle cx="15" cy="15" r="13" style={{ stroke: t.track }} />
        <circle cx="15" cy="15" r="13" strokeDasharray={RING} style={{ stroke: c, strokeDashoffset: RING * (1 - part), transition: "stroke-dashoffset .6s var(--gc-ease), stroke .6s var(--gc-ease)" }} />
      </svg>
      <span style={{ position: "relative", width: 22, height: 22, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", color: c }}>
        {done && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
      </span>
    </span>
  );
}

const cell: CSSProperties = { width: "1.05em", height: "1.6em", borderRadius: 4, background: t.surface2, color: t.text, fontFamily: mono, fontWeight: 600 };

export default function ClaimsBoard() {
  const [steps, setSteps] = useState(START);
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const ok = useMotionOk();
  const on = useOnScreen(box);

  useEffect(() => {
    if (!ok || !on) return;
    let n = 0;
    const id = window.setInterval(() => {
      const row = n++ % ROWS.length;
      setSteps((prev) => prev.map((s, i) => (i === row ? (s + 1) % ROWS[i].steps.length : s)));
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [ok, on]);

  return (
    <div ref={setBox} className="gc-board" style={{ position: "relative", width: "100%", maxWidth: 520, textAlign: "left", borderRadius: 28, padding: 1, background: `linear-gradient(160deg, ${t.glassLine}, transparent 60%)`, boxShadow: t.cardShadow }}>
      <style>{claimsBoardCss}</style>
      <div style={{ borderRadius: 27, background: t.glassStrong, backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)", padding: "18px 18px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 4px 14px" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 600, fontSize: 15 }}>
            <span style={{ position: "relative", flex: "none", width: 8, height: 8 }}>
              <span className="gc-board-ping" style={{ position: "absolute", inset: 0, borderRadius: 99, background: t.done }} />
              <span style={{ position: "absolute", inset: 0, borderRadius: 99, background: t.done }} />
            </span>
            Claims desk
          </span>
          <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 500, letterSpacing: ".08em", color: t.text3 }}>SAMPLE DATA</span>
        </div>
        <ul aria-live="off" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          {ROWS.map((r, i) => {
            const s = steps[i];
            const done = s === r.steps.length - 1;
            return (
              <li key={r.id} style={{ padding: "14px 14px 12px", borderRadius: 18, background: t.surface, border: `1px solid ${t.border}` }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ minWidth: 0 }}>
                    <span className="gc-data" style={{ display: "block", fontFamily: mono, fontSize: 13, fontWeight: 500 }}>{r.id}</span>
                    <span style={{ display: "block", fontSize: 12.5, color: t.text2 }}>{r.kind}</span>
                  </span>
                  <SplitFlap text={r.steps[s]} cells={12} still={!ok} style={{ fontSize: "clamp(12px, 1.05vw, 14px)" }} cellStyle={{ ...cell, color: done ? t.done : t.text }} />
                </div>
                <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10 }}>
                  <Ring part={(s + 1) / r.steps.length} done={done} />
                  <span className="gc-board-did" style={{ minWidth: 0, flex: 1, fontSize: 13, color: t.text2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.did[s]}</span>
                  <span style={{ flex: "none", fontFamily: mono, fontSize: 12, fontWeight: 500, padding: "3px 8px", borderRadius: 999, background: t.brandSoft, color: t.brand }}>{r.clock}</span>
                </div>
              </li>
            );
          })}
        </ul>
        <div style={{ marginTop: 12, textAlign: "center", fontFamily: mono, fontSize: 12, fontWeight: 500, letterSpacing: ".06em", color: t.text3 }}>READ FROM YOUR CLAIM SYSTEM · EVERY STEP ON RECORD</div>
      </div>
    </div>
  );
}
