import type { IncomingMessage, ServerResponse } from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";
import { bookingMessage, postToSlack, type BookingForSlack } from "./_slack.js";

/**
 * POST /api/cal-booking — Cal.com calls this when a walkthrough is booked,
 * moved or cancelled; the team hears about it in Slack.
 *
 * Cal.com signs the raw body with the webhook's secret (HMAC-SHA256, hex, in
 * `x-cal-signature-256`). Without CAL_WEBHOOK_SECRET set, or with a signature
 * that does not match, nothing is posted. Other trigger events are accepted
 * and ignored, so Cal.com does not retry them.
 */

const TRIGGERS = new Set(["BOOKING_CREATED", "BOOKING_RESCHEDULED", "BOOKING_CANCELLED"]);

function reply(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

/** The exact bytes Cal.com signed. Read from the stream before anything parses it. */
async function rawBody(req: IncomingMessage & { body?: unknown }): Promise<string> {
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString("utf8");
  return await new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer | string) => chunks.push(typeof c === "string" ? Buffer.from(c) : c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function signatureMatches(secret: string, body: string, header: string | string[] | undefined): boolean {
  const given = typeof header === "string" ? header.trim().toLowerCase() : "";
  if (!/^[0-9a-f]{64}$/.test(given)) return false;
  const expected = createHmac("sha256", secret).update(body, "utf8").digest("hex");
  return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(given, "hex"));
}

interface CalPayload {
  startTime?: string;
  cancellationReason?: string;
  attendees?: Array<{ name?: string; email?: string }>;
  responses?: Record<string, { value?: unknown } | undefined>;
}

/** A booking-form answer as text: Cal.com nests each one as { value }. */
function answer(p: CalPayload, key: string): string {
  const v = p.responses?.[key]?.value;
  return typeof v === "string" ? v.trim().slice(0, 200) : "";
}

export default async function handler(req: IncomingMessage & { body?: unknown; method?: string }, res: ServerResponse) {
  if (req.method !== "POST") return reply(res, 405, { ok: false, error: "method_not_allowed" });

  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret) return reply(res, 500, { ok: false, error: "server_misconfigured" });

  let body: string;
  try {
    body = await rawBody(req);
  } catch {
    return reply(res, 400, { ok: false, error: "unreadable_body" });
  }
  if (!signatureMatches(secret, body, req.headers["x-cal-signature-256"])) {
    return reply(res, 401, { ok: false, error: "bad_signature" });
  }

  let event: { triggerEvent?: string; payload?: CalPayload };
  try {
    event = JSON.parse(body);
  } catch {
    return reply(res, 400, { ok: false, error: "invalid_json" });
  }
  const trigger = event.triggerEvent || "";
  if (!TRIGGERS.has(trigger)) return reply(res, 200, { ok: true, ignored: trigger || "unknown" });

  const p = event.payload || {};
  const attendee = p.attendees?.[0] || {};
  const start = p.startTime ? new Date(p.startTime) : null;
  const booking: BookingForSlack = {
    trigger: trigger as BookingForSlack["trigger"],
    name: (attendee.name || answer(p, "name") || "Someone").slice(0, 120),
    email: (attendee.email || answer(p, "email")).slice(0, 200),
    company: answer(p, "company"),
    start: start && !Number.isNaN(start.getTime()) ? start : null,
    reason: (p.cancellationReason || "").slice(0, 200),
  };

  const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;
  if (SLACK_WEBHOOK_URL) {
    const sent = await postToSlack(SLACK_WEBHOOK_URL, bookingMessage(booking));
    if (!sent.ok) console.error("[cal-booking] slack notice failed:", sent.error);
  }
  return reply(res, 200, { ok: true });
}
