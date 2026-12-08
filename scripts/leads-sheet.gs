/**
 * The leads Google Sheet's web app — the endpoint behind SHEETS_WEBHOOK_URL.
 * It is NOT run from this repo: it lives in the sheet (Extensions → Apps Script).
 * Kept here so the version that runs is written down.
 *
 * What it does: checks the shared secret, then appends one row, writing each
 * value under the column it belongs to. A column is found by its header, so
 * "Work email", "work_email" and "Work Email" are the same column. A field with
 * no column yet gets one, added at the end — the hospital form's mobile, city
 * and consent fields arrive that way the first time.
 *
 * It writes to the tab named "Waitlist" (the first tab if there is none), and
 * marks every new lead "New" in the Status column, as the first script did.
 *
 * Set up (once):
 * 1. Project Settings → Script properties → add SHARED_SECRET with the same
 *    value as SHEETS_SHARED_SECRET in Vercel (the value the old script kept in
 *    its code — never write it in this file).
 * 2. Deploy → Manage deployments → edit the existing web app → Version: New
 *    version → Deploy. Editing the existing deployment keeps the same URL, so
 *    nothing changes in Vercel.
 */

/** Every field the website sends, in the order new columns are added. */
const FIELDS = [
  ["submitted_at", "Submitted at"],
  ["name", "Name"],
  ["work_email", "Work email"],
  ["phone", "Mobile"],
  ["company", "Company or hospital"],
  ["city", "City"],
  ["role", "Role"],
  ["monthly_claim_volume", "Claim volume"],
  ["segment", "Segment"],
  ["consent", "Consent"],
  ["consent_version", "Consent text"],
  ["consent_at", "Consent at"],
  ["source", "Source"],
  ["status", "Status"],
];

/** What a field holds when the website sends nothing for it. */
const DEFAULTS = { status: "New", source: "hero-landing" };

const TAB = "Waitlist";

/** Other headers an older sheet may already use for the same field. */
const ALIASES = {
  submitted_at: ["timestamp", "date", "submitted", "time"],
  name: ["name", "fullname"],
  work_email: ["email", "workemail", "emailid"],
  role: ["role", "designation", "title"],
  phone: ["mobile", "phone", "mobilenumber"],
  company: ["company", "companyorhospital", "hospital"],
  monthly_claim_volume: ["claimvolume", "monthlyclaimvolume", "volume", "monthlyvolume"],
  status: ["status", "stage"],
  consent_version: ["consenttext", "consentversion"],
};

function norm(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * A value as the sheet should show it. Text that starts with = + - or @ would
 * be read as a formula ("+91 98450 12345" shows #ERROR!, and a visitor could
 * type a formula into the form), so it is written as plain text.
 */
function asText(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string" && /^[=+\-@]/.test(value)) return "'" + value;
  return value;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** The column number (1-based) of each field, adding a column for a field that has none. */
function columnsFor(sheet) {
  const width = Math.max(sheet.getLastColumn(), 1);
  const header = sheet.getRange(1, 1, 1, width).getValues()[0].map(norm);
  const at = {};
  FIELDS.forEach(function (pair) {
    const key = pair[0];
    const names = [norm(key), norm(pair[1])].concat(ALIASES[key] || []);
    let i = header.findIndex(function (h) { return h && names.indexOf(h) !== -1; });
    if (i === -1) {
      i = header.filter(function (h) { return h; }).length === 0 && sheet.getLastRow() === 0 ? header.length - 1 : header.length;
      sheet.getRange(1, i + 1).setValue(pair[1]);
      header[i] = norm(pair[1]);
    }
    at[key] = i + 1;
  });
  return at;
}

function doPost(e) {
  try {
    const secret = PropertiesService.getScriptProperties().getProperty("SHARED_SECRET");
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!secret || data.secret !== secret) return json({ ok: false, error: "forbidden" });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const book = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = book.getSheetByName(TAB) || book.getSheets()[0];
      const at = columnsFor(sheet);
      const width = Math.max.apply(null, Object.keys(at).map(function (k) { return at[k]; }).concat([sheet.getLastColumn()]));
      const row = new Array(width).fill("");
      FIELDS.forEach(function (pair) {
        const key = pair[0];
        let value = key === "submitted_at" ? new Date() : data[key];
        if ((value === undefined || value === null || value === "") && DEFAULTS[key]) value = DEFAULTS[key];
        row[at[key] - 1] = asText(value);
      });
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}
