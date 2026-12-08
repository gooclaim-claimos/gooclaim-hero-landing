import { BOOKING_URL, bookingLink } from "@/lib/booking";
import { t } from "@/legacy/tokens";
import { Tags } from "./formParts";
import type { HospitalLead } from "./hospitalLead";

/** After the lead is saved: thank the person, and offer a time straight away. */
export default function HospitalDone({ lead }: { lead: HospitalLead }) {
  const first = lead.name.trim().split(/\s+/).slice(0, 2).join(" ");
  return (
    <div role="status" aria-live="polite">
      <div style={{ textAlign: "center" }}>
        <div style={{ margin: "6px auto 0", display: "flex", width: 64, height: 64, borderRadius: 999, alignItems: "center", justifyContent: "center", background: t.greenSoft, color: t.green }}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h2 style={{ margin: "16px 0 0", fontSize: 26, lineHeight: 1.15, fontWeight: 500, letterSpacing: "-0.025em", color: t.text }}>
          Thank you{first ? `, ${first}` : ""}.
        </h2>
        <p style={{ margin: "8px auto 0", maxWidth: 360, fontSize: 14, lineHeight: 1.5, color: t.text2 }}>
          Our team will reach out to plan your walkthrough. A copy is on its way to your email.
        </p>
      </div>

      {BOOKING_URL ? (
        <div style={{ marginTop: 22, padding: 18, borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: t.text }}>Prefer to pick a time now?</div>
          <div style={{ marginTop: 2, fontSize: 12.5, color: t.text3 }}>20 minutes, on a video call. Your details are filled in for you.</div>
          <a
            href={bookingLink({ name: lead.name, work_email: lead.work_email, company: lead.hospital })}
            target="_blank"
            rel="noreferrer"
            className="hl-primary"
            style={{ marginTop: 14, minHeight: 46, fontSize: 14, textDecoration: "none", boxShadow: "none" }}
          >
            Pick a time
          </a>
        </div>
      ) : null}

      <div style={{ marginTop: 18 }}>
        <Tags items={["Consent recorded"]} />
      </div>
    </div>
  );
}
