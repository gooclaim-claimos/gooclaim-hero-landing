import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import HospitalLeadForm from "@/connect/HospitalLeadForm";
import { Tags } from "@/connect/formParts";
import { SEO_HOSPITAL_CONNECT } from "@/lib/seo";
import { css, mono, t } from "@/legacy/tokens";
import { ThemeStyle } from "@/theme/ThemeProvider";
import Logo from "@/site/Logo";

const NEXT = [
  { title: "Our team reaches out", body: "To the number and email you leave here" },
  { title: "A 20-minute walkthrough", body: "Around your payers and your hospital system" },
  { title: "We plan your onboarding together", body: "Your export, your alerts, your desk" },
];

/** Layout that the inline styles cannot say: the two columns on wide screens, the order on phones. */
const LAYOUT = `
.hc-grid{display:grid;grid-template-columns:1fr;gap:14px;max-width:1200px;margin:0 auto;padding:8px 16px 40px}
.hc-stage{position:relative;overflow:hidden;border-radius:24px;padding:20px 20px 22px}
.hc-steps{display:none}
.hc-form{border-radius:28px;padding:24px 20px}
@media (min-width:900px){
  .hc-grid{grid-template-columns:1.05fr 1fr;gap:0;padding:24px 32px 64px}
  .hc-stage{border-radius:36px 0 0 36px;padding:56px 52px}
  .hc-steps{display:flex}
  .hc-form{border-radius:0 36px 36px 0;padding:56px 52px}
  .hc-h1{font-size:44px !important}
  .hc-lead{font-size:15px !important}
}
`;

/**
 * /hospitals/connect — where a hospital lands from the QR code on our printed
 * material. No site navigation: one job, the form.
 */
export default function HospitalConnect() {
  return (
    <div className="lg-scope" style={{ minHeight: "100vh", background: t.bg, color: t.text, fontFamily: "Inter, system-ui, sans-serif", lineHeight: 1.5 }}>
      <SEOHead seo={SEO_HOSPITAL_CONNECT} path="/hospitals/connect" />
      <ThemeStyle css={css} />
      <style dangerouslySetInnerHTML={{ __html: LAYOUT }} />

      <header style={{ maxWidth: 1200, margin: "0 auto", padding: "18px 20px 8px", display: "flex", alignItems: "center", gap: 10 }}>
        <Link to="/" aria-label="Gooclaim home" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: t.text, textDecoration: "none" }}>
          <Logo size={24} />
          <span style={{ fontSize: 16, fontWeight: 600 }}>Gooclaim</span>
        </Link>
        <span style={{ padding: "3px 10px", borderRadius: 999, border: `1px solid ${t.border}`, fontFamily: mono, fontSize: 10.5, letterSpacing: ".08em", textTransform: "uppercase", color: t.text3 }}>
          For hospitals
        </span>
      </header>

      <main className="hc-grid">
        <section className="hc-stage" style={{ background: t.panel }}>
          <div style={{ fontFamily: mono, fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", color: t.brand }}>For hospitals · Founding pilots open</div>
          <h1 className="hc-h1" style={{ margin: "10px 0 0", fontSize: 24, lineHeight: 1.1, fontWeight: 500, letterSpacing: "-0.03em" }}>
            Every pre-authorisation complete. <span style={{ color: t.text3 }}>Every discharge on the clock.</span>
          </h1>
          <p className="hc-lead" style={{ margin: "10px 0 0", maxWidth: 460, fontSize: 14, color: t.text2 }}>
            Leave your details — our team will reach out and plan a 20-minute walkthrough around your hospital.
          </p>
          <div className="hc-steps" style={{ marginTop: 30, flexDirection: "column", gap: 12 }}>
            {NEXT.map((item, i) => (
              <div key={item.title} style={{ display: "flex", gap: 14, alignItems: "center", padding: "14px 16px", borderRadius: 20, background: t.surface, border: `1px solid ${t.border}` }}>
                <span style={{ flex: "none", display: "flex", width: 30, height: 30, borderRadius: 999, alignItems: "center", justifyContent: "center", background: t.btnBg, color: t.btnText, fontSize: 13, fontWeight: 600 }}>{i + 1}</span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: t.text }}>{item.title}</div>
                  <div style={{ fontSize: 14, color: t.text2 }}>{item.body}</div>
                </div>
              </div>
            ))}
            <div style={{ marginTop: 14 }}>
              <Tags items={["Read-only", "Stored in India", "Consent first"]} align="flex-start" />
            </div>
          </div>
        </section>

        <section className="hc-form" style={{ background: t.surface, border: `1px solid ${t.border}`, boxShadow: t.softShadow }}>
          <HospitalLeadForm />
        </section>
      </main>

      <footer style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px 32px", display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", fontSize: 13, color: t.text3 }}>
        <span>
          Questions first? Write to{" "}
          <a href="mailto:contact@gooclaim.com" style={{ color: t.text2 }}>contact@gooclaim.com</a>
        </span>
        <Link to="/privacy" style={{ color: t.text2 }}>Privacy notice</Link>
        <Link to="/" style={{ color: t.text2 }}>gooclaim.com</Link>
      </footer>
    </div>
  );
}
