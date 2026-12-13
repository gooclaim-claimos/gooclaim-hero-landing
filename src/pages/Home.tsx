import SEOHead from "@/components/SEOHead";
import { COUNTRY_ALTERNATES, SEO_HOME } from "@/lib/seo";
import { orgJsonLd, softwareJsonLd, websiteJsonLd } from "@/lib/structured";
import Nav from "@/site/Nav";
import Footer from "@/site/Footer";
import AnnouncementBar from "@/site/AnnouncementBar";
import MobileCta from "@/site/MobileCta";
import { ThemeStyle } from "@/theme/ThemeProvider";
import Hero from "@/home/Hero";
import Problem, { TrustStrip } from "@/home/Problem";
import HowItFits from "@/home/HowItFits";
import Connects from "@/home/Connects";
import ThreeJobs from "@/home/ThreeJobs";
import HowTheAiWorks from "@/home/HowTheAiWorks";
import { GoingLive, Voice, Walkthrough } from "@/home/VoiceAndLaunch";
import { homeCss, t } from "@/home/theme";

/**
 * The homepage. Not wrapped in SiteLayout: the design puts the early-access
 * announcement ABOVE the shared header, so it composes Nav and Footer itself.
 * --gc-chrome (homeCss) is the height of that bar plus the header, so the hero
 * fills exactly the rest of the screen.
 */
export default function Home() {
  return (
    <>
      <SEOHead seo={SEO_HOME} path="/" alternates={COUNTRY_ALTERNATES} jsonLd={[orgJsonLd, softwareJsonLd, websiteJsonLd]} />
      <ThemeStyle css={homeCss} />
      <div className="gc-home" style={{ minHeight: "100svh", background: t.bg, color: t.text, fontFamily: "Inter, 'Noto Sans Devanagari', system-ui, sans-serif", fontSize: 16, lineHeight: 1.5, transition: "background .3s, color .3s" }}>
        <a href="#main" className="gc-skip">Skip to content</a>
        <AnnouncementBar colors={{ bg: t.annBg, text: t.annText, btnBg: t.annBtnBg, btnText: t.annBtnText }} />
        <Nav />
        <main id="main" tabIndex={-1}>
          <Hero />
          <TrustStrip />
          <Problem />
          <HowItFits />
          <Connects />
          <ThreeJobs />
          <HowTheAiWorks />
          <Voice />
          <GoingLive />
          <Walkthrough />
        </main>
        <Footer />
        <MobileCta heroId="top" endId="walkthrough" colors={{ bg: t.btnBg, text: t.btnText, shadow: t.floatShadow }} />
      </div>
    </>
  );
}
