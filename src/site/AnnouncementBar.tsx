import { Link } from "react-router-dom";

/**
 * The early-access bar above the homepage header, with a close button.
 *
 * Closing it is remembered in this browser under a key named after THIS
 * message, so a new announcement (a new key) shows again. index.html reads the
 * key before the first paint and sets `data-ann="off"` on <html>, so a visitor
 * who closed it never sees it flash back while the page loads. Nothing is sent
 * anywhere; it is one flag in localStorage.
 */
export const ANNOUNCEMENT_KEY = "gooclaim-ann:voice-early-access";

export const announcementCss =
  `[data-ann="off"] .gc-ann{display:none!important}` +
  `.gc-ann-x{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:999px;border:none;background:transparent;color:inherit;opacity:.75}` +
  `.gc-ann-x::after{content:"";position:absolute;inset:-8px}` +
  `.gc-ann-x:hover{opacity:1;background:rgba(255,255,255,.12)}` +
  `.gc-ann-x:focus-visible{outline:2px solid #60A5FA;outline-offset:2px}`;

function close() {
  try {
    localStorage.setItem(ANNOUNCEMENT_KEY, "1");
  } catch {
    // Storage blocked (private mode): the bar still closes for this visit.
  }
  document.documentElement.dataset.ann = "off";
}

export default function AnnouncementBar({ colors }: { colors: { bg: string; text: string } }) {
  return (
    <div className="gc-ann" role="region" aria-label="Announcement" style={{ position: "relative", background: colors.bg, color: colors.text, fontSize: 13, padding: "8px 48px", display: "flex", justifyContent: "center", alignItems: "center", gap: 12, flexWrap: "wrap", textAlign: "center" }}>
      <style>{announcementCss}</style>
      <span className="gc-ann-pill" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 500, letterSpacing: ".06em", whiteSpace: "nowrap", padding: "2px 8px", borderRadius: 999, border: "1px solid rgba(255,255,255,.25)" }}>EARLY ACCESS</span>
      <span className="gc-wide-text">Voice calls are now in early access — English, Hindi and Hinglish.</span>
      <span className="gc-narrow-text" style={{ whiteSpace: "nowrap" }}>Voice calls · early access</span>
      <Link to="/call" className="gc-hit" style={{ border: "1px solid rgba(255,255,255,.35)", padding: "2px 12px", borderRadius: 999, fontWeight: 500, whiteSpace: "nowrap" }}>
        Try a 30-second call
      </Link>
      <button type="button" className="gc-ann-x" onClick={close} aria-label="Dismiss announcement" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}
