import { useRef, useState, type FormEvent } from "react";
import { sourceWithUtm } from "@/lib/waitlist";
import { Field, Spinner } from "@/legacy/waitlistParts";
import { t } from "@/legacy/tokens";
import { Choice, Consent, PhoneField, PrimaryButton, Progress, Tags } from "./formParts";
import HospitalDone from "./HospitalDone";
import {
  CASHLESS_VOLUMES,
  CONSENT_TEXT,
  EMPTY_LEAD,
  ROLES,
  stepOneErrors,
  stepTwoErrors,
  toPayload,
  type HospitalLead,
  type StepOneField,
  type StepTwoField,
} from "./hospitalLead";

type Phase = "you" | "hospital" | "sending" | "done";

const ARROW = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/**
 * Two short steps — who you are, then your hospital — and a thank-you that
 * offers a time slot. The lead is saved by /api/waitlist before any booking,
 * so a visitor who closes the calendar is still a lead.
 */
export default function HospitalLeadForm() {
  const [lead, setLead] = useState<HospitalLead>(EMPTY_LEAD);
  const [phase, setPhase] = useState<Phase>("you");
  const [errorsOne, setErrorsOne] = useState<Partial<Record<StepOneField, string>>>({});
  const [errorsTwo, setErrorsTwo] = useState<Partial<Record<StepTwoField, string>>>({});
  const [sendError, setSendError] = useState("");
  const refs = {
    name: useRef<HTMLInputElement>(null),
    phone: useRef<HTMLInputElement>(null),
    work_email: useRef<HTMLInputElement>(null),
    hospital: useRef<HTMLInputElement>(null),
    city: useRef<HTMLInputElement>(null),
  };

  function update<K extends keyof HospitalLead>(key: K, value: HospitalLead[K]) {
    setLead((prev) => ({ ...prev, [key]: value }));
    // A fixed field stops showing its error at once.
    setErrorsOne((prev) => (key in prev ? { ...prev, [key]: undefined } : prev));
    setErrorsTwo((prev) => (key in prev ? { ...prev, [key]: undefined } : prev));
  }

  function next(e: FormEvent) {
    e.preventDefault();
    const errors = stepOneErrors(lead);
    setErrorsOne(errors);
    const first = (["name", "phone", "work_email"] as const).find((k) => errors[k]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    setPhase("hospital");
    window.setTimeout(() => refs.hospital.current?.focus(), 50);
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    const errors = stepTwoErrors(lead);
    setErrorsTwo(errors);
    if (errors.hospital) return refs.hospital.current?.focus();
    if (errors.city) return refs.city.current?.focus();
    if (errors.role || errors.consent) return;
    setPhase("sending");
    setSendError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(lead, sourceWithUtm("hospital-connect"))),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      if (!res.ok || !data?.ok) throw new Error(String(res.status));
      setPhase("done");
    } catch {
      setPhase("hospital");
      setSendError("We could not send this just now. Please try again in a moment, or write to contact@gooclaim.com.");
    }
  }

  if (phase === "done") return <HospitalDone lead={lead} />;

  if (phase === "you") {
    return (
      <form onSubmit={next} noValidate>
        <Progress step={1} label="You" aside="Under a minute" />
        <h2 style={{ margin: "22px 0 0", fontSize: 26, lineHeight: 1.15, fontWeight: 500, letterSpacing: "-0.025em", color: t.text }}>Tell us who to call.</h2>
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 16 }}>
          <Field ref={refs.name} id="hl-name" label="Full name" value={lead.name} onChange={(v) => update("name", v)} placeholder="Your name" autoComplete="name" required error={errorsOne.name} />
          <PhoneField ref={refs.phone} value={lead.phone} onChange={(v) => update("phone", v)} error={errorsOne.phone} />
          <Field
            ref={refs.work_email}
            id="hl-email"
            label="Work email"
            type="email"
            value={lead.work_email}
            onChange={(v) => update("work_email", v)}
            placeholder="name@hospital.in"
            autoComplete="email"
            inputMode="email"
            required
            error={errorsOne.work_email}
          />
        </div>
        <div style={{ marginTop: 22 }}>
          <PrimaryButton>Continue {ARROW}</PrimaryButton>
        </div>
        <div style={{ marginTop: 18 }}>
          <Tags items={["Consent first", "Never sold"]} />
        </div>
      </form>
    );
  }

  const sending = phase === "sending";
  return (
    <form onSubmit={send} noValidate>
      <Progress step={2} label="Hospital" aside="Almost done" />
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <Field ref={refs.hospital} id="hl-hospital" label="Hospital" value={lead.hospital} onChange={(v) => update("hospital", v)} placeholder="Hospital name" autoComplete="organization" required error={errorsTwo.hospital} />
        <Field ref={refs.city} id="hl-city" label="City" value={lead.city} onChange={(v) => update("city", v)} placeholder="City" autoComplete="address-level2" required error={errorsTwo.city} />
        <Choice name="hl-role" label="Your role" options={ROLES} value={lead.role} onChange={(v) => update("role", v)} error={errorsTwo.role} />
        <Choice name="hl-volume" label="Cashless claims a month" options={CASHLESS_VOLUMES} value={lead.volume} onChange={(v) => update("volume", v)} optional />
        <Consent checked={lead.consent} onChange={(v) => update("consent", v)} text={CONSENT_TEXT} error={errorsTwo.consent} />
      </div>
      {sendError ? (
        <div role="alert" style={{ marginTop: 16, padding: "10px 14px", borderRadius: 12, border: `1px solid ${t.redLine}`, background: t.redSoft, fontSize: 13, color: t.red }}>
          {sendError}
        </div>
      ) : null}
      <div style={{ marginTop: 20 }}>
        <PrimaryButton disabled={sending}>{sending ? <><Spinner /> Sending…</> : "Request a walkthrough"}</PrimaryButton>
      </div>
      <button
        type="button"
        onClick={() => setPhase("you")}
        disabled={sending}
        style={{ display: "block", margin: "12px auto 0", padding: "6px 10px", border: 0, background: "none", color: t.text2, font: "inherit", fontSize: 14, fontWeight: 500, cursor: "pointer" }}
      >
        &larr; Back
      </button>
    </form>
  );
}
