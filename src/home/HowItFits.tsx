import type { CSSProperties, ReactNode } from "react";
import ExplodedLayers, { type Layer, type Step } from "@/effects/ExplodedLayers";
import { SAMPLE_CLAIM } from "@/data/sampleClaim";
import { eyebrow, h2 } from "./Problem";
import { Chip, GOOCLAIM, ICON, Icon, Mark, REACH } from "./osParts";
import { mono, t } from "./theme";

/**
 * 02 · How it fits — Gooclaim OS as the layer it is, shown by following one
 * question through it: a member asks on WhatsApp, the OS checks consent and
 * identity first, reads the claim from the tenant's own system (read-only),
 * seals every step in the ledger, hands the team its next safe step through
 * Orion, and sends the answer back — checked before it goes. Sample data.
 */
const tag: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 6, minHeight: 28, padding: "0 10px", borderRadius: 999, fontFamily: mono, fontSize: 10.5, letterSpacing: ".06em", background: t.brandSoft, color: t.brand, transition: "background .4s, color .4s" };
const doneTag: CSSProperties = { ...tag, background: t.greenSoft, color: t.green };
const row: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" };
const card: CSSProperties = { padding: "12px 14px", borderRadius: 14, background: t.surface, border: `1px solid ${t.border}`, fontSize: 14 };
const small: CSSProperties = { fontFamily: mono, fontSize: 10, letterSpacing: ".08em", color: t.text3 };

const Tick = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/** A tag that turns green with a tick once its step is reached; `delay` staggers a row. */
const Check = ({ on, label, delay = 0 }: { on: boolean; label: string; delay?: number }) => (
  <span style={{ ...(on ? doneTag : tag), transitionDelay: on ? `${delay}ms` : "0ms" }}>
    {on && <Tick />}
    {label}
  </span>
);

const Bubble = ({ who, children, me }: { who: string; children: ReactNode; me?: boolean }) => (
  <div className="gc-xl-in" style={{ maxWidth: 300, padding: "8px 12px", borderRadius: me ? "14px 14px 4px 14px" : "14px 14px 14px 4px", background: me ? t.btnBg : t.surface, color: me ? t.btnText : t.text, border: me ? "none" : `1px solid ${t.border}`, fontSize: 12.5 }}>
    <div style={{ ...small, color: me ? "inherit" : t.text3, opacity: me ? 0.7 : 1, marginBottom: 2 }}>{who}</div>
    {children}
  </div>
);

const LEDGER = [
  { ev: "consent.granted", hash: "9f2c…a71e" },
  { ev: "identity.verified", hash: "41bd…0c93" },
  { ev: "claim.read", hash: "7e19…b4d8" },
];

const LAYERS: Layer[] = [
  {
    key: "reach",
    label: "Where people reach you",
    tint: t.osBlue,
    body: ({ seen }) => (
      <div style={{ display: "grid", gap: 10 }}>
        <div style={row}>
          {REACH.map((p) => <Chip key={p.label} part={p} style={{ minHeight: 38 }} />)}
        </div>
        {seen("reply") ? (
          <Bubble who="GOOCLAIM · CHECKED">Documents pending — discharge summary.</Bubble>
        ) : seen("ask") ? (
          <Bubble who="MEMBER · WHATSAPP" me>
            Mere father ke claim ka status?
          </Bubble>
        ) : null}
      </div>
    ),
  },
  {
    key: "os",
    label: "Gooclaim OS",
    tint: t.osCyan,
    body: ({ seen }) => (
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ flex: "none", display: "flex", filter: `drop-shadow(0 6px 16px ${t.osHalo})` }}>
          <Mark src={GOOCLAIM} size={40} />
        </span>
        <div style={row}>
          <Check on={seen("check")} label="CONSENT" />
          <Check on={seen("check")} label="OTP" delay={250} />
          <Check on={seen("check")} label="CLOCK WATCHED" delay={500} />
        </div>
      </div>
    ),
  },
  {
    key: "cms",
    label: "Your claim system",
    tint: t.amber,
    body: ({ seen }) => (
      <div style={{ display: "grid", gap: 10 }}>
        <Chip part={{ label: "Your claim system", sub: "Read-only · nothing written back", tint: t.osCyan, soft: t.osCyanSoft, mark: <Icon d={ICON.cms} size={17} /> }} />
        {seen("read") && (
          <div className="gc-xl-in" style={{ ...row, fontFamily: mono, fontSize: 12 }}>
            <span>{SAMPLE_CLAIM.number}</span>
            <span style={{ ...tag, background: t.amberSoft, color: t.amber }}>DOCS PENDING</span>
          </div>
        )}
      </div>
    ),
  },
  {
    key: "ledger",
    label: "Ledger and your team",
    tint: t.osGreen,
    body: ({ seen }) => (
      <div style={{ display: "grid", gap: 6 }}>
        {seen("seal") ? (
          LEDGER.map((l, i) => (
            <div key={l.ev} className="gc-xl-in" style={{ display: "flex", justifyContent: "space-between", gap: 10, fontFamily: mono, fontSize: 11.5, color: t.text2, animationDelay: `${i * 180}ms` }}>
              <span>{l.ev}</span>
              <span style={{ color: t.text3 }}>{l.hash}</span>
            </div>
          ))
        ) : (
          <span style={small}>APPEND-ONLY LEDGER</span>
        )}
        {seen("team") && (
          <div className="gc-xl-in" style={{ ...row, marginTop: 6 }}>
            <Mark src={GOOCLAIM} size={18} />
            <span style={doneTag}>ORION · NEXT SAFE STEP</span>
          </div>
        )}
      </div>
    ),
  },
];

const STEPS: Step[] = [
  {
    key: "ask",
    layer: 0,
    title: "A member asks on WhatsApp",
    detail: (
      <div style={{ ...card, display: "grid", gap: 6 }}>
        <span style={small}>WHATSAPP · HINGLISH · SAMPLE</span>
        <span>“Mere father ke claim ka status kya hai?”</span>
      </div>
    ),
  },
  {
    key: "check",
    layer: 1,
    title: "Gooclaim OS checks first",
    detail: (
      <div style={{ ...card, display: "grid", gap: 8 }}>
        <span style={{ display: "flex", gap: 8, alignItems: "center", color: t.green }}>
          <Tick /> Consent asked and given
        </span>
        <span style={{ display: "flex", gap: 8, alignItems: "center", color: t.green }}>
          <Tick /> OTP to the registered number
        </span>
        <span style={{ display: "flex", gap: 8, alignItems: "center", color: t.green }}>
          <Tick /> The regulator’s clock is now watched
        </span>
      </div>
    ),
  },
  {
    key: "read",
    layer: 2,
    title: "It reads the claim from your system",
    detail: (
      <div style={{ ...card, display: "grid", gap: 6 }}>
        <span style={small}>READ-ONLY · NOTHING WRITTEN BACK</span>
        <span>
          Claim {SAMPLE_CLAIM.number} · <b style={{ fontWeight: 600 }}>Documents pending</b> — discharge summary
        </span>
        <span style={{ fontSize: 12.5, color: t.text2 }}>As per your records, with the date they were updated.</span>
      </div>
    ),
  },
  {
    key: "seal",
    layer: 3,
    title: "Every step is sealed in the ledger",
    detail: (
      <div style={{ ...card, display: "grid", gap: 6, fontFamily: mono, fontSize: 12 }}>
        {LEDGER.map((l) => (
          <span key={l.ev} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <span>{l.ev}</span>
            <span style={{ color: t.text3 }}>{l.hash}</span>
          </span>
        ))}
        <span style={{ color: t.amber, fontSize: 11 }}>Append-only · chained with SHA-256</span>
      </div>
    ),
  },
  {
    key: "team",
    layer: 3,
    title: "Your team gets the next safe step",
    detail: (
      <div style={{ ...card, display: "grid", gap: 6 }}>
        <span style={small}>ORION · AI CLAIMS COWORKER</span>
        <span>Remind the hospital for the discharge summary — evidence attached.</span>
        <span style={{ fontSize: 12.5, color: t.green, fontWeight: 500 }}>A person says yes.</span>
      </div>
    ),
  },
  {
    key: "reply",
    layer: 0,
    title: "The answer goes back — checked before it is sent",
    detail: (
      <div style={{ ...card, display: "grid", gap: 8 }}>
        <span>
          Claim {SAMPLE_CLAIM.number} (insurer’s records): <b style={{ fontWeight: 600 }}>Documents pending.</b> We still need the discharge summary.
        </span>
        <span style={row}>
          <span style={doneTag}>CHECKED BEFORE SENT</span>
          <span style={tag}>SOURCE &amp; DATE</span>
        </span>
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
      <p style={{ margin: "20px 0 40px", fontSize: 18, color: t.text2, maxWidth: 660 }}>Follow one question through it — from a member’s message to the checked answer, every step on record.</p>
      <ExplodedLayers layers={LAYERS} steps={STEPS} plane={{ bg: t.surface2, border: t.border, shadow: t.floatShadow, text: t.text, text2: t.text2, text3: t.text3, packet: t.brand, done: t.done }} />
    </section>
  );
}
