import { Link } from "react-router-dom";
import { CHANNEL_CONNECTORS, SOURCE_CONNECTORS, type Connector } from "@/data/connectors";
import OrbitRings, { type Ring } from "@/effects/OrbitRings";
import ConnectorIcon from "@/site/ConnectorIcon";
import { eyebrow, h2 } from "./Problem";
import { GOOCLAIM, ICON, Icon } from "./osParts";
import { t } from "./theme";

/**
 * 03 · Connects — the tools a tenant already runs, on two rings around
 * Gooclaim OS: the channels members reach them on (inner ring) and the data
 * sources their knowledge, helpdesk and work tools connect as (outer ring).
 *
 * Every mark is a real connector from data/connectors.ts (an airweave-fork
 * source, or Gooclaim's own channel) with its unchanged icon. Wordmark-shaped
 * icons are left off the rings — they do not fit a round tile.
 */
const pick = (ids: string[]): Connector[] => ids.map((id) => SOURCE_CONNECTORS.find((c) => c.id === id)).filter((c): c is Connector => !!c);

const KNOWLEDGE = pick(["sharepoint", "google_drive", "confluence", "onedrive", "notion", "s3", "dropbox", "google_docs"]);
const WORK = pick(["salesforce", "zendesk", "slack", "jira", "freshdesk", "teams", "hubspot", "intercom", "zoom", "airtable"]);

const item = (c: Connector, size: number) => ({ key: c.id, label: c.name, node: <ConnectorIcon c={c} size={size} /> });

const RINGS: Ring[] = [
  {
    key: "channels",
    radius: 19,
    seconds: 46,
    line: t.violet,
    items: [...CHANNEL_CONNECTORS.map((c) => item(c, 26)), { key: "voice", label: "Voice calls", node: <span style={{ color: t.violet, display: "flex" }}><Icon d={ICON.voice} size={24} /></span> }],
  },
  { key: "knowledge", radius: 33, seconds: 80, reverse: true, line: t.osCyan, items: KNOWLEDGE.map((c) => item(c, 24)) },
  { key: "work", radius: 46, seconds: 120, line: t.osGreen, items: WORK.map((c) => item(c, 22)) },
];

const SUMMARY = `Gooclaim OS at the centre of three rings: member channels (WhatsApp, Gmail, Outlook, voice calls), knowledge sources (${KNOWLEDGE.map((c) => c.name).join(", ")}) and work tools (${WORK.map((c) => c.name).join(", ")}).`;

/**
 * The centre: the Gooclaim shield on its own — no box, no label — with a thin
 * ring around it that a band of light travels along, and a soft glow behind.
 */
const centreCss =
  `@keyframes gcHaloTurn{to{transform:rotate(360deg)}}` +
  `.gc-halo-run{animation:gcHaloTurn 7s linear infinite}` +
  `@keyframes gcHaloBreathe{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}` +
  `.gc-halo-glow{animation:gcHaloBreathe 5s cubic-bezier(.45,0,.55,1) infinite}` +
  `@media (prefers-reduced-motion:reduce){.gc-halo-run,.gc-halo-glow{animation:none}}`;

// A ring 2px thick: everything inside the circle is cut away.
const ringMask = "radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px))";

function Centre() {
  return (
    <div style={{ position: "relative", width: "clamp(88px, 24cqw, 150px)", aspectRatio: "1 / 1" }}>
      <style>{centreCss}</style>
      <span aria-hidden="true" className="gc-halo-glow" style={{ position: "absolute", inset: "-35%", borderRadius: 999, background: t.osAura, filter: "blur(36px)", opacity: t.osAuraOp }} />
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: 999, border: `1px solid ${t.osWire}` }} />
      <span aria-hidden="true" className="gc-halo-run" style={{ position: "absolute", inset: 0, borderRadius: 999, background: `conic-gradient(from 0deg, transparent 0deg, transparent 200deg, ${t.brand} 300deg, ${t.osCyan} 352deg, transparent 360deg)`, WebkitMask: ringMask, mask: ringMask, filter: `drop-shadow(0 0 8px ${t.brand}) drop-shadow(0 0 2px ${t.osCyan})` }} />
      <img src={GOOCLAIM} alt="Gooclaim" width={72} height={72} style={{ position: "absolute", left: "50%", top: "50%", width: "48%", height: "auto", transform: "translate(-50%, -50%)", filter: `drop-shadow(0 8px 24px ${t.osHalo})` }} />
    </div>
  );
}

const legend = (color: string, text: string) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 15, color: t.text2 }}>
    <span style={{ width: 10, height: 10, borderRadius: 99, border: `2px solid ${color}` }} />
    {text}
  </span>
);

export default function Connects() {
  return (
    <section id="connects" style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px, 8.33vw, 120px) 24px 40px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "clamp(32px, 5vw, 72px)" }}>
        <div style={{ flex: "1 1 380px", minWidth: 0 }}>
          <div style={eyebrow}>03 · CONNECTS TO WHAT YOU RUN</div>
          <h2 style={{ ...h2, maxWidth: 560 }}>
            Plugged into the tools you already use. <span style={{ color: t.text3 }}>No new system for your team.</span>
          </h2>
          <p style={{ margin: "20px 0 0", fontSize: 18, color: t.text2, maxWidth: 520 }}>Members reach you on WhatsApp, email and voice. Your documents, helpdesk and work tools connect as data sources — read, never written to.</p>
          <div style={{ display: "flex", gap: 36, marginTop: 32, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 44, fontWeight: 500, letterSpacing: "-0.04em", lineHeight: 1 }}>{SOURCE_CONNECTORS.length}</div>
              <div style={{ marginTop: 6, fontSize: 14, color: t.text2 }}>data sources, ready to connect</div>
            </div>
            <div>
              <div style={{ fontSize: 44, fontWeight: 500, letterSpacing: "-0.04em", lineHeight: 1 }}>3</div>
              <div style={{ marginTop: 6, fontSize: 14, color: t.text2 }}>member channels · voice in early access</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 28 }}>
            {legend(t.violet, "Inner ring · where members reach you")}
            {legend(t.osCyan, "Middle ring · where your knowledge lives")}
            {legend(t.osGreen, "Outer ring · where your team works")}
          </div>
          <Link to="/platform#connectors" className="gc-btn" style={{ display: "inline-flex", marginTop: 28, padding: "12px 20px", borderRadius: 999, background: t.btnBg, color: t.btnText, fontSize: 15, fontWeight: 500 }}>
            See every connector →
          </Link>
        </div>
        <div role="img" aria-label={SUMMARY} style={{ flex: "1 1 420px", minWidth: 0, maxWidth: 600, margin: "0 auto" }}>
          <OrbitRings rings={RINGS} centre={<Centre />} tile={{ bg: t.surface, border: t.border, shadow: t.osFloat }} line={t.osWire} />
        </div>
      </div>
    </section>
  );
}
