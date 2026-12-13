import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ALL_CONNECTORS } from "@/data/connectors";
import FloatingIcons, { type Floater } from "@/effects/FloatingIcons";
import Magnetic from "@/effects/Magnetic";
import ConnectorIcon from "@/site/ConnectorIcon";
import { openWaitlist } from "@/lib/waitlist";
import ClaimsBoard from "./ClaimsBoard";
import { mono, t } from "./theme";

/**
 * The first screen: what Gooclaim OS is, for whom, and the one thing to do —
 * beside a claims board that shows claims moving. Sized to the screen the
 * visitor has (minus the header and the early-access bar, see --gc-chrome), so
 * the whole hero and its buttons are in view without a scroll.
 */
const BUILT_FOR = [
  { label: "TPAs", to: "/solutions/tpas" },
  { label: "Insurers", to: "/solutions/insurers" },
  { label: "Hospitals", to: "/solutions/hospitals" },
];

/**
 * Real connectors (data/connectors.ts) hanging around the board, near and far.
 * Placed in the hero's edges and around the board so they never sit on text.
 */
const FLOAT_AT: [string, number, number, number][] = [
  ["whatsapp", 90, 15, 0.95],
  ["gmail", 63, 11, 0.55],
  ["slack", 77, 7, 0.2],
  ["sharepoint", 96, 50, 0.75],
  ["salesforce", 91, 86, 0.6],
  ["zendesk", 67, 92, 0.25],
  ["google_drive", 4, 20, 0.15],
  ["outlook_mail", 5, 84, 0.3],
  ["jira", 54, 94, 0.1],
];
const FLOATERS: Floater[] = FLOAT_AT.flatMap(([id, x, y, depth]) => {
  const c = ALL_CONNECTORS.find((k) => k.id === id);
  return c ? [{ key: id, x, y, depth, label: c.name, node: <ConnectorIcon c={c} size={Math.round(22 + depth * 10)} /> }] : [];
});

const grad: CSSProperties = { backgroundImage: t.osGrad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
const glassPill: CSSProperties = { border: `1px solid ${t.border}`, background: t.osGlass, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" };

export const heroCss =
  `.gc-hero{min-height:calc(100svh - var(--gc-chrome,104px))}` +
  `.gc-hero-grid{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:clamp(32px,4vw,64px);align-items:center}` +
  `.gc-hero h1{font-size:clamp(40px,min(4.1vw,8vh),80px)}.gc-hero h1 .gc-line{white-space:nowrap}@media (min-width:1024px){.gc-hero h1 .gc-line{display:inline-block}}` +
  // Small phones: the first line still fits on one line.
  `@media (max-width:391px){.gc-hero h1{font-size:10.2vw}}` +
  `@media (max-width:1179px){.gc-hero-floats{display:none}}` +
  `@media (max-width:1023px){.gc-hero{min-height:0}.gc-hero-grid{grid-template-columns:minmax(0,1fr);text-align:center}.gc-hero-copy{align-items:center!important}.gc-hero-row{justify-content:center}.gc-hero-board{justify-content:center}}` +
  `@media (max-height:720px) and (min-width:1024px){.gc-hero-lead{font-size:16px!important;margin-top:16px!important}.gc-hero-ctas{margin-top:22px!important}}`;

export default function Hero() {
  return (
    <section id="top" className="gc-hero" style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", borderBottom: `1px solid ${t.border}` }}>
      <style>{heroCss}</style>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${t.osDot} 1px, transparent 1px)`, backgroundSize: "32px 32px", WebkitMaskImage: "radial-gradient(ellipse 70% 70% at 70% 50%, #000 10%, transparent 100%)", maskImage: "radial-gradient(ellipse 70% 70% at 70% 50%, #000 10%, transparent 100%)" }} />
      <div aria-hidden="true" style={{ position: "absolute", width: 620, height: 620, right: "-6%", top: "8%", borderRadius: 999, background: t.meshA, animation: "gcDrift 18s ease-in-out infinite" }} />
      <div aria-hidden="true" style={{ position: "absolute", width: 520, height: 520, right: "18%", bottom: "-22%", borderRadius: 999, background: t.meshB, animation: "gcDrift 22s ease-in-out infinite reverse" }} />
      <div aria-hidden="true" style={{ position: "absolute", width: 480, height: 480, left: "-10%", top: "-18%", borderRadius: 999, background: t.meshC }} />

      <FloatingIcons className="gc-hero-floats" items={FLOATERS} tile={{ bg: t.glassStrong, border: t.glassLine, shadow: t.floatShadow, label: t.text2 }} />

      <div className="gc-hero-grid" style={{ position: "relative", width: "100%", maxWidth: 1240, margin: "0 auto", padding: "clamp(40px, 6vh, 72px) clamp(16px, 4vw, 40px)" }}>
        <div className="gc-hero-copy" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <span style={{ ...glassPill, display: "inline-flex", alignItems: "center", gap: 10, minHeight: 36, padding: "0 14px 0 10px", borderRadius: 999, fontSize: 13.5, color: t.text2 }}>
            <img src="/logo-gooclaim.svg" alt="" width={18} height={18} />
            The Claim OS for TPAs, Insurers &amp; Hospitals
          </span>
          <h1 style={{ margin: "22px 0 0", lineHeight: 1.03, fontWeight: 500, letterSpacing: "-0.045em" }}>
            <span className="gc-line">Built for every claim.</span>
            <br />
            <span className="gc-line" style={grad}>Every channel.</span> <span className="gc-line" style={grad}>Every CMS.</span>
          </h1>
          <p className="gc-hero-lead" style={{ margin: "22px 0 0", maxWidth: 560, fontSize: "clamp(17px, 1.35vw, 19px)", color: t.text2 }}>Claims don’t get stuck at the decision. They get stuck between the steps. Gooclaim OS keeps every claim moving — and every clock in sight.</p>
          <div className="gc-hero-ctas gc-hero-row" style={{ marginTop: 30, display: "flex", gap: 12, flexWrap: "wrap"}}>
            <Magnetic>
              <button type="button" onClick={() => openWaitlist("home-hero")} style={{ display: "inline-flex", alignItems: "center", gap: 10, height: 56, padding: "0 28px", borderRadius: 999, border: "none", background: t.btnBg, color: t.btnText, fontSize: 17, fontWeight: 500, boxShadow: t.floatShadow }}>
                Book a walkthrough
                <span aria-hidden="true">→</span>
              </button>
            </Magnetic>
            <Magnetic>
              <Link to="/call" className="gc-btn" style={{ ...glassPill, display: "inline-flex", alignItems: "center", gap: 12, height: 56, padding: "0 24px 0 12px", borderRadius: 999, color: t.text, fontSize: 17, fontWeight: 500 }}>
                <span style={{ width: 32, height: 32, borderRadius: 999, background: t.osPlay, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                    <path d="M7 4l14 8-14 8z" />
                  </svg>
                </span>
                Try a 30-second call
              </Link>
            </Magnetic>
          </div>
          <div className="gc-hero-row" style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 13, color: t.text3}}>
            <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 500, letterSpacing: ".08em" }}>BUILT FOR</span>
            {BUILT_FOR.map((s) => (
              <Link key={s.to} to={s.to} style={{ ...glassPill, display: "inline-flex", alignItems: "center", minHeight: 32, padding: "0 12px", borderRadius: 999, color: t.text2, fontWeight: 500 }}>{s.label}</Link>
            ))}
            <Link to="/try" style={{ marginLeft: 6, minHeight: 32, display: "inline-flex", alignItems: "center", fontSize: 14, color: t.text2 }}>or message the claims desk →</Link>
          </div>
        </div>
        <div className="gc-hero-board" style={{ display: "flex", justifyContent: "flex-end" }}>
          <ClaimsBoard />
        </div>
      </div>
    </section>
  );
}
