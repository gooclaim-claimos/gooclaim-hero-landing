import type { ReactNode } from "react";
import ExplodedLayers, { type Layer } from "@/effects/ExplodedLayers";
import { eyebrow, h2 } from "./Problem";
import { GOOCLAIM, ICON, Icon, Mark, app } from "./osParts";
import { t } from "./theme";

/**
 * 02 · How it fits — Gooclaim OS as the layer it is: between the channels
 * people reach a tenant on and the claim system the tenant already runs, with
 * every step on record and the team in the loop. Shown as an isometric stack
 * a light runs down through, one layer after another.
 */

/** An upright icon tile that stands on a slab. */
const Tile = ({ children, size = 46 }: { children: ReactNode; size?: number }) => (
  <span style={{ width: size, height: size, borderRadius: Math.round(size * 0.3), background: t.surface, border: `1px solid ${t.border}`, boxShadow: t.osFloat, display: "flex", alignItems: "center", justifyContent: "center", color: t.text2 }}>{children}</span>
);

const LAYERS: Layer[] = [
  {
    key: "reach",
    label: "Where people reach you",
    title: "A member asks — on WhatsApp, email or a call",
    text: "In their own language. The question arrives on the channel they already use.",
    tags: ["WHATSAPP", "EMAIL", "VOICE"],
    tint: t.osBlue,
    icons: (
      <>
        <Tile>{app("whatsapp", 24)}</Tile>
        <Tile>{app("gmail", 22)}</Tile>
        <Tile>
          <span style={{ color: t.violet, display: "flex" }}>
            <Icon d={ICON.voice} size={20} />
          </span>
        </Tile>
      </>
    ),
  },
  {
    key: "os",
    label: "Gooclaim OS",
    title: "Checks first — consent, identity, the clock",
    text: "Consent and OTP before any claim detail. The regulator’s clock starts being watched.",
    tags: ["CONSENT FIRST", "OTP", "CLOCK WATCHED"],
    tint: t.osCyan,
    icons: (
      <Tile size={58}>
        <Mark src={GOOCLAIM} size={34} />
      </Tile>
    ),
  },
  {
    key: "cms",
    label: "Your claim system",
    title: "Reads the claim from your records",
    text: "Read-only — nothing is written back. Every answer names its source and date.",
    tags: ["READ-ONLY", "SOURCE & DATE"],
    tint: t.amber,
    icons: (
      <Tile size={52}>
        <span style={{ color: t.osCyan, display: "flex" }}>
          <Icon d={ICON.cms} size={24} />
        </span>
      </Tile>
    ),
  },
  {
    key: "ledger",
    label: "Ledger and your team",
    title: "Seals every step, hands your team the next one",
    text: "Each step is chained in an append-only ledger. Orion suggests the next safe step; a person says yes. The checked answer goes back to the member.",
    tags: ["SHA-256 LEDGER", "ORION", "A PERSON SAYS YES"],
    tint: t.osGreen,
    icons: (
      <>
        <Tile>
          <span style={{ color: t.amber, display: "flex" }}>
            <Icon d={ICON.ledger} size={22} />
          </span>
        </Tile>
        <Tile>
          <Mark src={GOOCLAIM} size={24} />
        </Tile>
      </>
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
      <p style={{ margin: "20px 0 48px", fontSize: 18, color: t.text2, maxWidth: 660 }}>Follow one question down through it — from a member’s message to a checked answer, every step on record.</p>
      <ExplodedLayers layers={LAYERS} colours={{ slab: t.surface2, edge: t.track, border: t.border, text: t.text, text2: t.text2, tagBg: t.surface2, light: t.brand, shadow: t.slabShadow }} />
    </section>
  );
}
