import type { CSSProperties, ReactNode } from "react";
import { t } from "./theme";

/**
 * The parts of the Claim OS picture: the channels people reach a tenant on and
 * the tenant's own side. App marks are the real files in public/connectors/
 * (see data/connectors.ts); a part with no app behind it (voice, the claim
 * system, the ledger) keeps a line icon.
 */
export const ICON = {
  voice: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  cms: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  ledger: "M9 4h6v3H9zM7 5.5H5V21h14V5.5h-2M8.5 13.5l2.5 2.5 4.5-5",
};

export const Icon = ({ d, size }: { d: string; size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const Mark = ({ src, size }: { src: string; size: number }) => <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" style={{ width: size, height: size, flex: "none" }} />;
export const app = (id: string, size: number) => <Mark src={`/connectors/${id}.svg`} size={size} />;
export const GOOCLAIM = "/logo-gooclaim.svg";

export interface Part {
  label: string;
  sub?: string;
  tint: string;
  soft: string;
  mark: ReactNode;
}

export const REACH: Part[] = [
  { label: "Email", tint: t.osBlue, soft: t.osBlueSoft, mark: <span style={{ display: "flex", gap: 2 }}>{app("gmail", 15)}{app("outlook_mail", 15)}</span> },
  { label: "WhatsApp", tint: t.osGreen, soft: t.greenSoft, mark: app("whatsapp", 20) },
  { label: "Voice calls", tint: t.violet, soft: t.violetSoft, mark: <Icon d={ICON.voice} size={18} /> },
];

export function Chip({ part, style }: { part: Part; style?: CSSProperties }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, minHeight: 44, padding: "6px 14px 6px 6px", borderRadius: 14, background: t.surface, border: `1px solid ${t.border}`, whiteSpace: "nowrap", textAlign: "left", ...style }}>
      <span style={{ flex: "none", width: 32, height: 32, borderRadius: 10, background: part.soft, color: part.tint, display: "flex", alignItems: "center", justifyContent: "center" }}>{part.mark}</span>
      <span style={{ lineHeight: 1.25 }}>
        <span style={{ display: "block", fontSize: 14, fontWeight: 600 }}>{part.label}</span>
        {part.sub && <span style={{ display: "block", fontSize: 12, color: t.text2 }}>{part.sub}</span>}
      </span>
    </div>
  );
}
