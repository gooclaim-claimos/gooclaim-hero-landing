import type { CSSProperties } from "react";
import ExplodedLayers, { type Layer } from "@/effects/ExplodedLayers";
import { SAMPLE_CLAIM } from "@/data/sampleClaim";
import { eyebrow, h2 } from "./Problem";
import { Chip, GOOCLAIM, ICON, Icon, Mark, REACH } from "./osParts";
import { mono, t } from "./theme";

/**
 * 02 · How it fits — Gooclaim OS as the layer it is: between the channels
 * people reach a tenant on and the claim system the tenant already runs, with
 * every step written to the ledger. The stack lifts apart on scroll (exploded
 * view) so each layer can be read on its own.
 */
const tag: CSSProperties = { display: "inline-flex", alignItems: "center", minHeight: 30, padding: "0 12px", borderRadius: 999, fontFamily: mono, fontSize: 10.5, letterSpacing: ".06em", background: t.brandSoft, color: t.brand };
const row: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8 };

const LAYERS: Layer[] = [
  {
    key: "reach",
    label: "Where people reach you",
    sub: "Members, hospitals and agents write, message and call on the channels they already use.",
    tint: t.osBlue,
    body: (
      <div style={row}>
        {REACH.map((p) => <Chip key={p.label} part={p} />)}
      </div>
    ),
  },
  {
    key: "os",
    label: "Gooclaim OS",
    sub: "Asks for consent first, checks every reply against the claim, watches every clock and hands the case to a person when it matters.",
    tint: t.osCyan,
    body: (
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ flex: "none", width: 52, height: 52, borderRadius: 16, background: t.surface, border: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Mark src={GOOCLAIM} size={30} />
        </span>
        <div style={row}>
          <span style={tag}>CONSENT FIRST</span>
          <span style={tag}>CHECKED BEFORE SENT</span>
          <span style={tag}>EVERY CLOCK WATCHED</span>
        </div>
      </div>
    ),
  },
  {
    key: "team",
    label: "Your team, with Orion",
    sub: "Orion, the AI claims coworker, shows what needs a person, the claim read for them and the next safe step. A person says yes.",
    tint: t.osGreen,
    body: (
      <div style={row}>
        <Chip part={{ label: "Orion", sub: "AI claims coworker", tint: t.osBlue, soft: t.osBlueSoft, mark: <Mark src={GOOCLAIM} size={20} /> }} />
        <span style={{ ...tag, background: t.greenSoft, color: t.green }}>WORK PULSE</span>
        <span style={{ ...tag, background: t.greenSoft, color: t.green }}>NEXT SAFE STEP</span>
      </div>
    ),
  },
  {
    key: "cms",
    label: "Your claim system and the ledger",
    sub: "Answers come from your own records, read-only. Decisions stay with you, and every step is sealed in an append-only ledger.",
    tint: t.amber,
    body: (
      <div style={{ display: "grid", gap: 8 }}>
        <Chip part={{ label: "Your claim system", sub: "Read-only · nothing written back", tint: t.osCyan, soft: t.osCyanSoft, mark: <Icon d={ICON.cms} size={17} /> }} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: mono, fontSize: 11.5, color: t.text2 }}>
          <span style={{ color: t.amber, display: "flex" }}>
            <Icon d={ICON.ledger} size={16} />
          </span>
          {SAMPLE_CLAIM.number} · message.sent · c07a…5f12
        </div>
      </div>
    ),
  },
];

export default function HowItFits() {
  return (
    <section id="how-it-fits" style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(60px, 8.33vw, 120px) 24px 40px" }}>
      <div style={eyebrow}>02 · HOW IT FITS</div>
      <h2 style={{ ...h2, maxWidth: 900 }}>
        One layer between your channels and your claim system. <span style={{ color: t.text3 }}>Nothing replaced.</span>
      </h2>
      <p style={{ margin: "20px 0 40px", fontSize: 18, color: t.text2, maxWidth: 660 }}>Gooclaim OS sits on top of what you already run — here it is, one layer at a time.</p>
      <ExplodedLayers layers={LAYERS} plane={{ bg: t.surface2, border: t.border, shadow: t.floatShadow, text2: t.text2, text3: t.text3 }} />
    </section>
  );
}
