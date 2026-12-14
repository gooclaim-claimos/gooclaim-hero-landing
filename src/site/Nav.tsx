import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { makeTheme } from "@/theme/theme";
import { ThemeStyle, useTheme } from "@/theme/ThemeProvider";
import { openWaitlist } from "@/lib/waitlist";
import Logo from "./Logo";

const { t, css } = makeTheme("nav", {
  navBg: ["rgba(250,250,249,.85)", "rgba(7,9,15,.8)"],
  border: ["#E7E5E4", "#232A38"],
  surface: ["#FFFFFF", "#0F131C"],
  text: ["#0C0A09", "#F5F5F4"],
  text2: ["#57534E", "#A8A29E"],
  text3: ["#78716C", "#8C8783"],
  btnBg: ["#0C0A09", "#F5F5F4"],
  btnText: ["#FAFAF9", "#0C0A09"],
  brand: ["#1D4ED8", "#60A5FA"],
  brandSoft: ["#EEF3FF", "rgba(96,165,250,.12)"],
  brandLine: ["#C7D7FE", "rgba(96,165,250,.35)"],
  activeBg: ["#F0EFED", "#151A25"],
});

const LINKS = [
  { label: "Platform", to: "/platform" },
  { label: "Orion", to: "/orion" },
  { label: "Solutions", to: "/solutions/tpas", match: "/solutions" },
  { label: "Security", to: "/security" },
  { label: "Pricing", to: "/pricing" },
];

/** Wide screens show the full bar; below 960px the bar is logo + theme + menu, the rest in a panel. */
const LAYOUT_CSS =
  // Two icons in one place: the old one blurs and shrinks away as the new one comes in.
  ".gc-swap{position:relative;display:block;flex:none;width:18px;height:18px}" +
  ".gc-swap svg{position:absolute;inset:0;opacity:0;transform:scale(.6);filter:blur(4px);transition:opacity .25s var(--gc-ease),transform .25s var(--gc-ease),filter .25s var(--gc-ease)}" +
  '.gc-swap svg[data-on="true"],:root[data-theme="dark"] .gc-sun,:root:not([data-theme="dark"]) .gc-moon{opacity:1!important;transform:none!important;filter:none!important}' +
  // The menu is the bar itself, grown taller.
  ".gc-nav-panel{display:none}" +
  "@media (max-width:959px){.gc-nav-panel{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .35s var(--gc-ease),visibility 0s .35s}" +
  '.gc-nav-panel[data-open="true"]{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .35s var(--gc-ease),visibility 0s}}' +
  ".gc-nav-narrow{display:none}" +
  "@media (max-width:959px){.gc-nav-wide{display:none!important}.gc-nav-narrow{display:flex}}";

function ThemeButton({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  return (
    <button type="button" onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title={dark ? "Light theme" : "Dark theme"} style={{ width: 44, height: 44, flex: "none", borderRadius: 999, border: `1px solid ${t.border}`, background: t.surface, color: t.text, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
      <span className="gc-swap">
      <svg className="gc-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg className="gc-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      </svg>
      </span>
    </button>
  );
}

function TryLive({ block }: { block?: boolean }) {
  return (
    <Link to="/try" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: block ? 46 : undefined, padding: block ? "0 16px" : "9px 14px", borderRadius: 999, border: `1px solid ${t.brandLine}`, background: t.brandSoft, color: t.brand, fontSize: block ? 15 : 14, fontWeight: 600, textDecoration: "none" }}>
      <span style={{ width: 7, height: 7, borderRadius: 999, background: t.brand }} />
      Try it live
    </Link>
  );
}

function Walkthrough({ block }: { block?: boolean }) {
  return (
    <button type="button" onClick={() => openWaitlist("nav-walkthrough")} style={{ padding: block ? "13px 16px" : "10px 16px", borderRadius: 999, border: "none", background: t.btnBg, color: t.btnText, font: "inherit", fontSize: block ? 15 : 14, fontWeight: 500, cursor: "pointer" }}>
      Book a walkthrough
    </button>
  );
}

export default function Nav() {
  const { pathname } = useLocation();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  // A link in the panel moves to another page: the panel closes with it.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (l: (typeof LINKS)[number]) => pathname.startsWith(l.match ?? l.to);

  return (
    <header style={{ position: "sticky", top: 0, zIndex: 30, background: t.navBg, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", borderBottom: `1px solid ${t.border}`, color: t.text, fontFamily: "Inter, system-ui, sans-serif" }}>
      <ThemeStyle css={css + LAYOUT_CSS} />
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "10px 20px", display: "flex", alignItems: "center", gap: 28 }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", minHeight: 44, gap: 10, fontWeight: 600, fontSize: 18, letterSpacing: "-0.02em", color: t.text, textDecoration: "none", flex: "none" }}>
          <Logo size={26} />
          <span>
            Gooclaim<span style={{ color: t.text3, fontWeight: 500 }}> OS</span>
          </span>
        </Link>
        <nav aria-label="Main" className="gc-nav-wide" style={{ display: "flex", gap: 4, fontSize: 14, flex: 1 }}>
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} aria-current={isActive(l) ? "page" : undefined} style={{ padding: "8px 12px", borderRadius: 999, textDecoration: "none", color: isActive(l) ? t.text : t.text2, background: isActive(l) ? t.activeBg : "transparent", fontWeight: isActive(l) ? 600 : 500 }}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="gc-nav-wide" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <TryLive />
          <ThemeButton dark={dark} toggle={toggle} />
          <Walkthrough />
        </div>
        <div className="gc-nav-narrow" style={{ marginLeft: "auto", alignItems: "center", gap: 8 }}>
          <ThemeButton dark={dark} toggle={toggle} />
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="gc-nav-panel" style={{ height: 44, padding: "0 16px 0 13px", borderRadius: 999, border: `1px solid ${t.border}`, background: t.surface, color: t.text, font: "inherit", fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <span className="gc-swap">
              {["M4 7h16M4 12h16M4 17h16", "M6 6l12 12M18 6L6 18"].map((d, i) => (
                <svg key={d} data-on={open === (i === 1)} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                  <path d={d} />
                </svg>
              ))}
            </span>
            Menu
          </button>
        </div>
      </div>
      <div id="gc-nav-panel" className="gc-nav-panel" data-open={open}>
        <div style={{ overflow: "hidden", minHeight: 0 }}>
        <div style={{ padding: "8px 20px 20px", borderTop: `1px solid ${t.border}` }}>
          <nav aria-label="Main" style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {LINKS.map((l) => (
              <Link key={l.to} to={l.to} aria-current={isActive(l) ? "page" : undefined} style={{ padding: "12px 12px", borderRadius: 12, textDecoration: "none", fontSize: 16, color: isActive(l) ? t.text : t.text2, background: isActive(l) ? t.activeBg : "transparent", fontWeight: isActive(l) ? 600 : 500 }}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginTop: 10 }}>
            <TryLive block />
            <Walkthrough block />
          </div>
        </div>
        </div>
      </div>
    </header>
  );
}
