/**
 * Posts lead and booking notices to the team's Slack channel through an
 * incoming webhook (SLACK_WEBHOOK_URL). A file name starting with "_" keeps
 * this a helper: Vercel does not serve it as a function.
 *
 * Slack is a notice, never the record: the Google Sheet is the record. A Slack
 * failure is logged and never fails the visitor's request.
 */

type Block = Record<string, unknown>;

export interface SlackMessage {
  /** Plain text: the push notification and the fallback where blocks cannot show. */
  text: string;
  blocks: Block[];
}

/** Slack's own escaping for text in mrkdwn: &, < and > only. */
export function slackEscape(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function istTime(date: Date): string {
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function fieldBlock(pairs: Array<[string, string]>): Block {
  return {
    type: "section",
    fields: pairs
      .filter(([, v]) => v)
      .map(([k, v]) => ({ type: "mrkdwn", text: `*${slackEscape(k)}*\n${v}` })),
  };
}

export interface LeadForSlack {
  name: string;
  work_email: string;
  phone: string;
  company: string;
  city: string;
  role: string;
  monthly_claim_volume: string;
  segment: string;
  source: string;
}

/** "New hospital lead" with who, where from, and how to reach them. */
export function leadMessage(p: LeadForSlack, at: Date): SlackMessage {
  const who = p.segment === "hospital" ? "hospital lead" : "walkthrough request";
  const place = [p.company, p.city].filter(Boolean).join(", ");
  const text = `New ${who}: ${p.name}${place ? ` · ${place}` : ""}`;
  const email = slackEscape(p.work_email);
  return {
    text,
    blocks: [
      { type: "header", text: { type: "plain_text", text: `New ${who}`, emoji: false } },
      fieldBlock([
        ["Name", slackEscape(p.name)],
        ["Role", slackEscape(p.role)],
        [p.segment === "hospital" ? "Hospital" : "Company", slackEscape(place)],
        ["Mobile", slackEscape(p.phone)],
        ["Email", `<mailto:${email}|${email}>`],
        ["Claim volume", slackEscape(p.monthly_claim_volume)],
      ]),
      {
        type: "context",
        elements: [{ type: "mrkdwn", text: `${slackEscape(istTime(at))} IST · came from \`${slackEscape(p.source)}\`` }],
      },
    ],
  };
}

export interface BookingForSlack {
  trigger: "BOOKING_CREATED" | "BOOKING_RESCHEDULED" | "BOOKING_CANCELLED";
  name: string;
  email: string;
  company: string;
  start: Date | null;
  reason: string;
}

const BOOKING_HEADLINE: Record<BookingForSlack["trigger"], string> = {
  BOOKING_CREATED: "Walkthrough booked",
  BOOKING_RESCHEDULED: "Walkthrough moved",
  BOOKING_CANCELLED: "Walkthrough cancelled",
};

export function bookingMessage(b: BookingForSlack): SlackMessage {
  const when = b.start ? `${istTime(b.start)} IST` : "";
  const headline = BOOKING_HEADLINE[b.trigger];
  const email = slackEscape(b.email);
  return {
    text: `${headline}: ${b.name}${when ? ` · ${when}` : ""}`,
    blocks: [
      { type: "header", text: { type: "plain_text", text: headline, emoji: false } },
      fieldBlock([
        ["Name", slackEscape(b.name)],
        ["When", slackEscape(when)],
        ["Email", email ? `<mailto:${email}|${email}>` : ""],
        ["Company", slackEscape(b.company)],
        ["Reason", slackEscape(b.reason)],
      ]),
    ],
  };
}

export async function postToSlack(webhookUrl: string, message: SlackMessage): Promise<{ ok: boolean; error?: string }> {
  try {
    const r = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
    });
    if (!r.ok) {
      const body = await r.text().catch(() => "");
      return { ok: false, error: `slack ${r.status}: ${body.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
