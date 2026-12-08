import { Component, type ErrorInfo, type ReactNode } from "react";

/**
 * If a page throws while rendering, the visitor gets a short message with a
 * way back instead of a blank white screen. Kept dependency-free and styled
 * inline so it still renders when the thing that broke is the page's styling.
 */
interface State {
  failed: boolean;
}

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // The browser console is the only log a static site has; no visitor data is in it.
    console.error("Page failed to render", error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <main role="alert" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", fontFamily: "Inter, system-ui, sans-serif", background: "#FAFAF9", color: "#0C0A09" }}>
        <img src="/logo-gooclaim.svg" alt="Gooclaim" width={44} height={44} />
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 500, letterSpacing: "-0.03em" }}>Something went wrong on this page.</h1>
        <p style={{ margin: 0, maxWidth: 440, color: "#57534E" }}>Reloading usually fixes it. If it keeps happening, write to us at contact@gooclaim.com.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <button type="button" onClick={() => window.location.reload()} style={{ padding: "12px 22px", borderRadius: 999, border: "none", background: "#0C0A09", color: "#FAFAF9", font: "inherit", fontWeight: 500, cursor: "pointer" }}>
            Reload the page
          </button>
          <a href="/" style={{ padding: "12px 22px", borderRadius: 999, border: "1px solid #E7E5E4", color: "#0C0A09", textDecoration: "none", fontWeight: 500 }}>
            Go to the homepage
          </a>
        </div>
      </main>
    );
  }
}
