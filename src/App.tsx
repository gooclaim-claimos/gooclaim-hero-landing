import { useEffect, type ReactNode } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import Home from "./pages/Home";
import India from "./pages/India";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Compliance from "./pages/Compliance";
import Pricing from "./pages/Pricing";
import Demo from "./pages/Demo";
import Solution from "./pages/Solution";
import TryIt from "./pages/TryIt";
import VoiceCall from "./pages/VoiceCall";
import NotFound from "./pages/NotFound";
import Module from "./pages/Module";
import Platform from "./pages/Platform";
import Orion from "./pages/Orion";
import Security from "./pages/Security";
import HospitalConnect from "./pages/HospitalConnect";
import WaitlistModal from "./components/WaitlistModal";
import ErrorBoundary from "./site/ErrorBoundary";
import { ThemeProvider } from "./theme/ThemeProvider";
import { useReveal } from "./site/useReveal";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (hash) {
      // A link to a section of a page ("/platform#faq"): land on it once the
      // page has rendered.
      const id = window.setTimeout(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
      }, 60);
      return () => window.clearTimeout(id);
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);
  // After the scroll reset above, so "on screen" is measured at the top.
  useReveal(pathname);
  return null;
}

function AppRoutes() {
  return (
    <ThemeProvider>
      <ScrollToTop />
      <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/in" element={<India />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/compliance" element={<Compliance />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/solutions/:slug" element={<Solution />} />
        <Route path="/try" element={<TryIt />} />
        <Route path="/call" element={<VoiceCall />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/platform" element={<Platform />} />
        <Route path="/platform/:slug" element={<Module />} />
        <Route path="/orion" element={<Orion />} />
        <Route path="/security" element={<Security />} />
        <Route path="/hospitals/connect" element={<HospitalConnect />} />
      </Routes>
      </ErrorBoundary>
      <WaitlistModal />
      <Analytics />
      <SpeedInsights />
    </ThemeProvider>
  );
}

interface AppProps {
  skipRouter?: boolean;
  children?: ReactNode;
}

export default function App({ skipRouter, children }: AppProps = {}) {
  if (skipRouter) {
    return <>{children ?? <AppRoutes />}</>;
  }
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
