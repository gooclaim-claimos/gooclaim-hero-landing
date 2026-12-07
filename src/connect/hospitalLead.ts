/**
 * The hospital lead form (/hospitals/connect): what it asks, how it checks the
 * answers, and what it sends to /api/waitlist. The page a hospital reaches by
 * scanning the QR code on our printed material.
 */

export const ROLES = ["Insurance desk", "Billing", "Administration", "Doctor", "Other"] as const;

/** Cashless claims the hospital handles in a month — a tap, not a number to type. */
export const CASHLESS_VOLUMES = ["Under 100", "100–500", "500–2,000", "2,000+"] as const;

/**
 * Which consent text the visitor agreed to. Saved with the lead, so the record
 * shows exactly what was shown. Change it whenever CONSENT_TEXT changes.
 */
export const CONSENT_VERSION = "hospital-lead-2026-12-07";
export const CONSENT_TEXT = "I agree that Gooclaim may contact me about a walkthrough and keep these details for that.";

export interface HospitalLead {
  name: string;
  work_email: string;
  phone: string;
  hospital: string;
  city: string;
  role: string;
  volume: string;
  consent: boolean;
}

export const EMPTY_LEAD: HospitalLead = {
  name: "",
  work_email: "",
  phone: "",
  hospital: "",
  city: "",
  role: "",
  volume: "",
  consent: false,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The ten digits of an Indian mobile number, without +91 or a leading 0; "" when it is not one. */
export function mobileDigits(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : "";
}

export type StepOneField = "name" | "work_email" | "phone";
export type StepTwoField = "hospital" | "city" | "role" | "consent";

/** Errors are written as fixes, not as "invalid". */
export function stepOneErrors(lead: HospitalLead): Partial<Record<StepOneField, string>> {
  const errors: Partial<Record<StepOneField, string>> = {};
  if (!lead.name.trim()) errors.name = "Please enter your name.";
  if (!mobileDigits(lead.phone)) errors.phone = "Enter a 10-digit mobile number, like 98450 12345.";
  const email = lead.work_email.trim();
  if (!email) errors.work_email = "Please enter your email.";
  else if (!EMAIL_RE.test(email)) errors.work_email = "Add the rest of the address, like name@hospital.in.";
  return errors;
}

export function stepTwoErrors(lead: HospitalLead): Partial<Record<StepTwoField, string>> {
  const errors: Partial<Record<StepTwoField, string>> = {};
  if (!lead.hospital.trim()) errors.hospital = "Please enter your hospital's name.";
  if (!lead.city.trim()) errors.city = "Please enter the city.";
  if (!lead.role) errors.role = "Pick the one closest to your work.";
  if (!lead.consent) errors.consent = "Tick the box so our team may contact you.";
  return errors;
}

/** The body for /api/waitlist. `company` carries the hospital, as the sheet already names it. */
export function toPayload(lead: HospitalLead, source: string) {
  const digits = mobileDigits(lead.phone);
  return {
    name: lead.name.trim(),
    work_email: lead.work_email.trim(),
    phone: digits ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : "",
    company: lead.hospital.trim(),
    city: lead.city.trim(),
    role: lead.role,
    monthly_claim_volume: lead.volume ? `${lead.volume} cashless claims a month` : "",
    segment: "hospital",
    consent: lead.consent,
    consent_version: CONSENT_VERSION,
    source,
  };
}
