import type { CSSProperties } from "react";
import BeforeAfter from "@/effects/BeforeAfter";
import { mono, t } from "./theme";

/**
 * The problem as one picture the visitor drags across: the same four parties
 * on the same claim, first passing it between them while the clock runs, then
 * with Gooclaim OS moving it — each one told, the clock kept.
 */
const PARTIES = [
  { who: "HOSPITAL", before: "“We sent the bill.”", after: "Discharge summary chased and received" },
  { who: "TPA", before: "“The insurer decides.”", after: "Documents complete, sent on" },
  { who: "INSURER", before: "“The TPA holds the data.”", after: "Decision read from the record" },
  { who: "MEMBER", before: "“Nobody tells me anything.”", after: "Told on WhatsApp, in Hindi", hot: true },
];

const TILT = ["-2.2deg", "1.6deg", "-1.2deg", "2deg"];

const layer: CSSProperties = { padding: "64px clamp(16px, 3vw, 36px) 28px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 14, alignContent: "start", minHeight: "100%" };
const who: CSSProperties = { fontFamily: mono, fontSize: 12, fontWeight: 500, letterSpacing: ".08em" };

function Clock({ ok }: { ok: boolean }) {
  return (
    <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: 10, marginTop: 6, padding: "12px 16px", borderRadius: 16, background: ok ? t.greenSoft : t.redBg, color: ok ? t.green : t.red, fontSize: 14, fontWeight: 500 }}>
      <span style={{ width: 8, height: 8, borderRadius: 99, background: "currentColor", flex: "none" }} />
      {ok ? "Within the IRDAI 3-hour discharge clock · every step on record" : "IRDAI 3-hour discharge clock running · nobody owns the next step"}
    </div>
  );
}

const Before = (
  <div style={{ ...layer, backgroundColor: t.bg, backgroundImage: `linear-gradient(${t.hotBg}, ${t.hotBg})` }}>
    {PARTIES.map((p, i) => (
      <div key={p.who} style={{ padding: 22, borderRadius: 22, background: t.surface, border: `1px dashed ${p.hot ? t.hotBorder : t.border}`, transform: `rotate(${TILT[i]})` }}>
        <div style={{ ...who, color: p.hot ? t.red : t.text3 }}>{p.who}</div>
        {/* The opening quote hangs outside, so the words line up with the label above. */}
        <div style={{ marginTop: 8, textIndent: "-0.45em", fontSize: 21, fontWeight: 500, letterSpacing: "-0.02em" }}>{p.before}</div>
      </div>
    ))}
    <Clock ok={false} />
  </div>
);

const After = (
  <div style={{ ...layer, background: t.surface2 }}>
    {PARTIES.map((p) => (
      <div key={p.who} style={{ padding: 22, borderRadius: 22, background: t.surface, border: `1px solid ${t.border}` }}>
        <div style={{ ...who, color: t.green, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 18, height: 18, borderRadius: 99, background: t.done, color: t.doneFg, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          {p.who}
        </div>
        <div style={{ marginTop: 8, fontSize: 19, fontWeight: 500, letterSpacing: "-0.02em" }}>{p.after}</div>
      </div>
    ))}
    <Clock ok />
  </div>
);

export default function ProblemCompare() {
  return (
    <BeforeAfter
      before={Before}
      after={After}
      beforeLabel="WITHOUT GOOCLAIM"
      afterLabel="WITH GOOCLAIM OS"
      start={55}
      style={{ marginTop: 48, borderRadius: 28, border: `1px solid ${t.border}`, boxShadow: t.softShadow }}
      knob={{ bg: t.btnBg, fg: t.btnText, line: t.text, focus: t.brand, shadow: t.floatShadow }}
    />
  );
}
