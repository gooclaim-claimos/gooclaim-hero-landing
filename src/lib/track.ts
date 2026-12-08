import { track as vercelTrack } from "@vercel/analytics";

/**
 * The site's conversion events, sent to Vercel Web Analytics (no cookies, no
 * visitor id — the same tool that counts page views).
 *
 * Only labels go in: which button (a fixed source name such as "home-hero")
 * or which call language. Never a name, email, phone, company or anything
 * the visitor typed. At most two properties per event (Vercel's Pro limit).
 *
 * Custom events are recorded on Vercel's Pro and Enterprise plans; on Hobby
 * the call is accepted and simply not stored.
 */
export type SiteEvent =
  /** A "Book a walkthrough" button opened the form. */
  | { name: "walkthrough_opened"; source: string }
  /** The walkthrough form was sent and accepted by /api/waitlist. */
  | { name: "walkthrough_requested"; source: string }
  /** A browser test call connected. */
  | { name: "call_started"; language: string }
  /** The visitor sent the first message in the Try it chat. */
  | { name: "chat_started" };

export function track(event: SiteEvent): void {
  if (typeof window === "undefined") return;
  const { name, ...props } = event;
  try {
    vercelTrack(name, props);
  } catch {
    // Analytics must never break the page; a lost count is fine.
  }
}
