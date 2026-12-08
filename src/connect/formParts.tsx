import { forwardRef, type ReactNode } from "react";
import { mono, t } from "@/legacy/tokens";

/** "Step 1 of 2 · You" with the page's one gradient as the fill. */
export function Progress({ step, label, aside }: { step: 1 | 2; label: string; aside: string }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontFamily: mono, fontSize: 11.5, letterSpacing: ".07em", textTransform: "uppercase", color: t.text3, whiteSpace: "nowrap" }}>
        <span style={{ color: t.text }}>Step {step} of 2 · {label}</span>
        <span>{aside}</span>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={2} aria-valuenow={step} aria-label={`Step ${step} of 2`} style={{ marginTop: 8, height: 4, borderRadius: 999, background: t.border, overflow: "hidden" }}>
        <div style={{ width: step === 1 ? "50%" : "100%", height: "100%", borderRadius: 999, background: t.brandGrad, transition: "width .35s ease-out" }} />
      </div>
    </div>
  );
}

interface PhoneProps {
  value: string;
  onChange: (v: string) => void;
  error?: string;
}

/** Mobile number with a fixed +91, the number keypad on phones, and one line on why we ask. */
export const PhoneField = forwardRef<HTMLInputElement, PhoneProps>(function PhoneField({ value, onChange, error }, ref) {
  const describedBy = error ? "hl-phone-error" : "hl-phone-help";
  return (
    <div>
      <label htmlFor="hl-phone" style={{ marginBottom: 6, display: "block", fontSize: 13, fontWeight: 500, color: t.text }}>
        Mobile number
      </label>
      <div className="hl-phone" data-invalid={error ? "true" : undefined}>
        <span aria-hidden="true" className="hl-phone-pre">+91</span>
        <input
          ref={ref}
          id="hl-phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="98450 12345"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
      </div>
      {error ? (
        <p id="hl-phone-error" style={{ margin: "6px 0 0", fontSize: 12, color: t.red }}>{error}</p>
      ) : (
        <p id="hl-phone-help" style={{ margin: "6px 0 0", fontSize: 12, color: t.text3 }}>Our team calls you on this number to plan the walkthrough.</p>
      )}
    </div>
  );
});

interface ChoiceProps {
  name: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  optional?: boolean;
  error?: string;
}

/** A row of pill choices (a radio group): a tap instead of typing. The chosen pill is ink-filled. */
export function Choice({ name, label, options, value, onChange, optional, error }: ChoiceProps) {
  return (
    <fieldset style={{ margin: 0, padding: 0, border: 0 }} aria-describedby={error ? `${name}-error` : undefined}>
      <legend style={{ marginBottom: 8, padding: 0, display: "flex", alignItems: "baseline", gap: 8, fontSize: 13, fontWeight: 500, color: t.text }}>
        {label}
        {optional ? <span style={{ fontSize: 11.5, fontWeight: 400, color: t.text3 }}>Optional</span> : null}
      </legend>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {options.map((opt) => (
          <label key={opt} style={{ cursor: "pointer" }}>
            <input type="radio" name={name} value={opt} checked={value === opt} onChange={() => onChange(opt)} className="sr-only" />
            <span className="lg-chip hl-chip">{opt}</span>
          </label>
        ))}
      </div>
      {error ? <p id={`${name}-error`} style={{ margin: "6px 0 0", fontSize: 12, color: t.red }}>{error}</p> : null}
    </fieldset>
  );
}

/** The consent the person gives themselves: never pre-ticked, the notice one tap away. */
export function Consent({ checked, onChange, text, error }: { checked: boolean; onChange: (v: boolean) => void; text: string; error?: string }) {
  return (
    <div>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer", fontSize: 13, lineHeight: 1.45, color: t.text2 }}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "hl-consent-error" : undefined}
          className="hl-check"
        />
        <span>
          {text}{" "}
          <a href="/privacy" target="_blank" rel="noreferrer" style={{ color: t.brand, textDecoration: "none" }}>
            Privacy notice
          </a>
        </span>
      </label>
      {error ? <p id="hl-consent-error" style={{ margin: "6px 0 0 28px", fontSize: 12, color: t.red }}>{error}</p> : null}
    </div>
  );
}

/** Tiny mono tags under the form: CONSENT FIRST, NEVER SOLD. */
export function Tags({ items, align = "center" }: { items: string[]; align?: "center" | "flex-start" }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: align }}>
      {items.map((item) => (
        <span key={item} style={{ padding: "4px 9px", borderRadius: 999, background: t.surface2, fontFamily: mono, fontSize: 10.5, letterSpacing: ".08em", textTransform: "uppercase", color: t.text3 }}>
          {item}
        </span>
      ))}
    </div>
  );
}

/** The primary action: an ink pill, never blue. */
export function PrimaryButton({ children, disabled, type = "submit" }: { children: ReactNode; disabled?: boolean; type?: "submit" | "button" }) {
  return (
    <button type={type} disabled={disabled} className="hl-primary">
      {children}
    </button>
  );
}
