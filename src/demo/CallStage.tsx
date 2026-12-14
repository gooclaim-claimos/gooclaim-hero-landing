import type { RefObject } from "react";
import { Link } from "react-router-dom";
import { openWaitlist } from "@/lib/waitlist";
import VoiceBars from "@/design-system/VoiceBars/VoiceBars";
import Logo from "@/site/Logo";
import { callTheme } from "./callTheme";
import type { CallLang } from "./speech";
import { mono, PHONE_PATH } from "./tryTheme";
import type { LiveCall, LiveProblem } from "./useLiveCall";

const { t } = callTheme;

const LANGS: [CallLang, string][] = [["en", "English"], ["hi", "हिन्दी · Hinglish"]];
type Look = "idle" | "speaking" | "listening" | "thinking" | "ended";
/** Dark enough in the middle for the white bars to be seen (3:1). */
const CORES: Partial<Record<Look, string>> = {
  speaking: "radial-gradient(circle at 30% 25%, #93C5FD 0%, #2563EB 28%, #1E3A8A 100%)",
  listening: "radial-gradient(circle at 30% 25%, #6EE7B7 0%, #047857 28%, #064E3B 100%)",
  thinking: "radial-gradient(circle at 30% 25%, #FDE68A 0%, #F59E0B 45%, #92400E 100%)",
};
const CORE_BASE = "radial-gradient(circle at 30% 25%, #C7D2FE 0%, #2563EB 42%, #0E7490 100%)";
const glass = { background: t.glass, border: `1px solid ${t.glassLine}`, backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" } as const;

/**
 * When a call cannot start, the visitor is never left at a dead end: a short,
 * friendly line and the two next steps — a walkthrough, or the messaging demo.
 * Only a microphone or check problem asks them to fix something themselves.
 */
const PROBLEMS: Record<Exclude<LiveProblem, "">, { title: string; body: string; offer: boolean }> = {
  unavailable: { title: "Our agent is busy on another call.", body: "Book a 20-minute walkthrough to hear it on your own claims — or try the messaging demo right now.", offer: true },
  not_configured: { title: "Our agent is busy on another call.", body: "Book a 20-minute walkthrough to hear it on your own claims — or try the messaging demo right now.", offer: true },
  daily_limit: { title: "Today’s trial calls are all taken.", body: "It has been a busy day. Book a walkthrough and we will run the agent on your own claims — or try the messaging demo now.", offer: true },
  ip_limit: { title: "You have had today’s trial calls.", body: "Liked what you heard? Book a 20-minute walkthrough to hear it on your own claims, in your members’ languages.", offer: true },
  dropped: { title: "The line dropped.", body: "Try the call again — or book a walkthrough and hear the agent on your own claims.", offer: true },
  verification: { title: "We could not confirm you are a person.", body: "Reload the page and try again.", offer: false },
  microphone: { title: "The agent needs your microphone.", body: "Allow the microphone for this page, then start the call again.", offer: false },
};

const ASK: Record<CallLang, [string, string][]> = {
  en: [["STATUS", "Where is my claim?"], ["SWITCH LANGUAGE", "Kya aap Hindi mein bata sakte hain?"], ["DOCUMENTS", "Which documents are pending?"], ["PAYMENT", "Has it been paid?"]],
  hi: [["STATUS", "Mera claim kahan tak pahuncha?"], ["DOCUMENTS", "कौन से दस्तावेज़ बाकी हैं?"], ["PAYMENT", "Payment hua kya?"], ["WRAP UP", "धन्यवाद, बस इतना ही"]],
};

/**
 * How a member is verified (founder 2026-11-17): reading the code out is this
 * demo's shortcut only; in production the member gets the code with a secure
 * link and enters it there.
 */
const VERIFY: { k: string; d: string }[] = [
  { k: "In this demo", d: "To keep the trial quick, you read the test code shown on screen out to the agent. That is only for this demo — the call runs on test data, never a real member’s." },
  { k: "In production", d: "The member receives a verification code on their registered mobile number, with a secure link. They enter the code through the link, and the Gooclaim voice agent verifies them before a single claim detail is shared." },
  { k: "Once verified", d: "The member can ask the agent anything, from simple questions to complex queries — claim status, pending documents, payments, complaints — with a hand-over to your team when a person is needed." },
];

interface Props {
  live: LiveCall;
  lang: CallLang;
  setLang: (l: CallLang) => void;
  /** Where the Turnstile check renders (only visible when Cloudflare asks). */
  checkBox: RefObject<HTMLDivElement>;
  /** A person has been confirmed: the call may start. */
  ready: boolean;
  onStart: () => void;
  /** Already on /try: switch to its messaging tab instead of linking to the same page. */
  onMessaging?: () => void;
}

/** The call itself: countdown ring, breathing core with bars that follow the real voices, captions, controls and lines to try. */
export default function CallStage({ live, lang, setLang, checkBox, ready, onStart, onMessaging }: Props) {
  const { phase, inCall, remaining, limitS } = live;
  const look: Look = phase === "connecting" ? "thinking" : phase === "live" ? (live.speaking ? "speaking" : "listening") : phase;
  const active = look === "speaking" || look === "listening";
  const rs = Math.ceil(remaining);
  const status: Record<Look, [string, string]> = {
    idle: [ready ? "Ready to call" : "Checking you are a person…", t.text2],
    thinking: ["Connecting…", t.warn],
    speaking: [live.wrapping ? "Wrapping up…" : "Agent speaking", t.brand],
    listening: [live.wrapping ? "Wrapping up…" : "Listening — speak now", t.green],
    ended: [live.trialEnded ? "Thanks for calling · recorded as a test" : "Call ended", t.text2],
  };
  const [statusText, statusColor] = status[look];

  const lastAgent = [...live.lines].reverse().find((l) => l.who === "agent");
  const lastYou = [...live.lines].reverse().find((l) => l.who === "caller");
  const agentLine = lastAgent ? lastAgent.text : lang === "hi" ? "कॉल शुरू करें — एजेंट पहले आपका कोड माँगेगा।" : "Start the call — the agent will first ask for your code.";
  const glowC = look === "listening" ? "16,185,129" : look === "thinking" ? "245,158,11" : "37,99,235";

  return (
    <section style={{ maxWidth: 1080, margin: "0 auto", padding: "8px 24px 40px" }}>
      <div style={{ position: "relative", overflow: "hidden", borderRadius: 36, border: `1px solid ${t.stageLine}`, background: t.stageBase, boxShadow: t.stageShadow }}>
        <div aria-hidden="true" style={{ position: "absolute", width: 560, height: 560, left: -140, top: -200, borderRadius: 999, background: t.meshA, animation: "gcDrift 14s ease-in-out infinite" }} />
        <div aria-hidden="true" style={{ position: "absolute", width: 520, height: 520, right: -160, bottom: -220, borderRadius: 999, background: t.meshB, animation: "gcDrift 18s ease-in-out infinite reverse" }} />
        <div aria-hidden="true" style={{ position: "absolute", width: 380, height: 380, right: "18%", top: -160, borderRadius: 999, background: t.meshC }} />

        <div style={{ position: "relative", padding: "clamp(20px, 4vw, 40px)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 34, height: 34, borderRadius: 10, background: t.glass, border: `1px solid ${t.glassLine}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Logo size={20} />
              </span>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Claims helpline · live agent</div>
                <div style={{ fontSize: 12, color: t.text2 }}>Test member · sample data · recorded as a test</div>
              </div>
            </div>
            <div role="radiogroup" aria-label="Call language" style={{ display: "inline-flex", padding: 4, borderRadius: 999, ...glass, opacity: inCall ? 0.5 : 1 }}>
              {LANGS.map(([k, label]) => (
                <button key={k} type="button" role="radio" aria-checked={lang === k} onClick={() => { if (!inCall) setLang(k); }} style={{ padding: "8px 16px", borderRadius: 999, border: "none", background: lang === k ? t.segOn : "transparent", color: lang === k ? t.segOnText : t.text2, boxShadow: lang === k ? "0 2px 8px rgba(0,0,0,.12)" : "none", font: "inherit", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "36px 0 8px" }}>
            <div style={{ position: "relative", width: 280, height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: 999, background: `conic-gradient(${rs <= 10 && phase === "live" ? t.danger : t.ringBrand} ${((remaining / limitS) * 360).toFixed(1)}deg, ${t.ringTrack} 0deg)`, transition: "background .5s linear" }} />
              <div aria-hidden="true" style={{ position: "absolute", inset: 5, borderRadius: 999, background: t.ringInner }} />
              {[0, -1.1].map((delay) => (
                <div key={delay} aria-hidden="true" style={{ position: "absolute", width: 196, height: 196, borderRadius: 999, border: `1.5px solid ${look === "listening" ? "rgba(16,185,129,.6)" : "rgba(37,99,235,.55)"}`, animation: "gcRing 2.2s ease-out infinite", animationDelay: `${delay}s`, animationPlayState: active ? "running" : "paused", opacity: active ? 1 : 0 }} />
              ))}
              <div style={{ position: "relative", width: 196, height: 196, borderRadius: 999, background: CORES[look] ?? CORE_BASE, boxShadow: `0 30px 80px rgba(${glowC},${inCall ? ".45" : ".28"}), inset 0 -10px 30px rgba(0,0,0,.18)`, display: "flex", alignItems: "center", justifyContent: "center", animation: "gcBreathe 3.6s ease-in-out infinite", transition: "background .6s, box-shadow .6s" }}>
                <div aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: 999, background: "radial-gradient(60% 50% at 32% 24%, rgba(255,255,255,.55) 0%, rgba(255,255,255,0) 70%)", opacity: active ? 0.35 : 1, transition: "opacity .6s" }} />
                {active ? (
                  // The agent's own voice while it speaks, the caller's microphone while it listens.
                  <span style={{ position: "relative", display: "flex", color: "#FFFFFF" }}>
                    <VoiceBars voices={live.voices} showing={live.speaking ? "agent" : "caller"} />
                  </span>
                ) : (
                  <span style={{ position: "relative", width: 84, height: 84, borderRadius: 999, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 20px rgba(15,23,42,.18)" }}><Logo size={52} /></span>
                )}
              </div>
            </div>
            <div style={{ marginTop: 18, fontFamily: mono, fontSize: 13, letterSpacing: ".04em", color: phase === "live" && rs <= 10 && !live.wrapping ? t.danger : t.text2 }}>
              {phase === "live" ? (live.wrapping ? "Time’s up · saying goodbye" : rs <= 10 ? `${rs} seconds left` : `0:${String(rs).padStart(2, "0")} remaining`) : live.trialEnded ? "0:00 · trial used" : `0:${String(limitS).padStart(2, "0")} free trial`}
            </div>
            <div aria-live="polite" style={{ marginTop: 4, fontSize: 14, fontWeight: 500, color: statusColor }}>{statusText}</div>
          </div>

          <div style={{ minHeight: 112, maxWidth: 720, margin: "8px auto 0", textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 }}>
            {lastYou && phase === "live" && <div lang={lastYou.lang === "hi" ? "hi" : undefined} style={{ fontSize: 15, color: t.text2, fontStyle: "italic" }}>“{lastYou.text}”</div>}
            <div lang={(lastAgent ? lastAgent.lang : lang) === "hi" ? "hi" : undefined} style={{ fontSize: "clamp(20px, 2.4vw, 26px)", lineHeight: 1.35, fontWeight: 400, letterSpacing: "-0.015em", color: t.text }}>{agentLine}</div>
          </div>

          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
            {!inCall ? (
              <button type="button" onClick={onStart} disabled={!ready} style={{ display: "inline-flex", alignItems: "center", gap: 12, height: 56, padding: "0 30px", borderRadius: 999, border: "none", background: t.btnBg, color: t.btnText, font: "inherit", fontSize: 16, fontWeight: 500, cursor: ready ? "pointer" : "wait", opacity: ready ? 1 : 0.6, boxShadow: "0 10px 30px rgba(12,10,9,.18)" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PHONE_PATH} /></svg>
                {phase === "ended" ? "Call again" : `Start ${limitS}-second call`}
              </button>
            ) : (
              <button type="button" onClick={() => void live.end()} style={{ display: "inline-flex", alignItems: "center", gap: 10, height: 56, padding: "0 28px", borderRadius: 999, border: "none", background: "#DC2626", color: "#fff", font: "inherit", fontSize: 16, fontWeight: 500, cursor: "pointer" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 15c5-5 13-5 18 0l-2.5 2.5-3-1.5v-2.5a10 10 0 0 0-7 0V16l-3 1.5z" /></svg>
                End call
              </button>
            )}
          </div>
          <div ref={checkBox} style={{ display: "flex", justifyContent: "center", marginTop: 12 }} />
          {live.code && (
            <div style={{ display: "flex", justifyContent: "center", marginTop: 12 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 14px", borderRadius: 999, background: t.glass, border: `1px solid ${t.glassLine}`, fontSize: 13, color: t.text2 }}>
                When asked, read this test code <b style={{ fontFamily: mono, fontSize: 14, letterSpacing: ".14em", color: t.text }}>{live.code}</b>
              </span>
            </div>
          )}
          {live.problem && (
            <div role="alert" className="gc-row-in" style={{ maxWidth: 560, margin: "16px auto 0", padding: "18px 20px", borderRadius: 20, ...glass, textAlign: "center" }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: t.text }}>{PROBLEMS[live.problem].title}</div>
              <div style={{ fontSize: 14, color: t.text2, marginTop: 6 }}>{PROBLEMS[live.problem].body}</div>
              {live.problemRef && <div style={{ fontFamily: mono, fontSize: 12, fontWeight: 500, color: t.text3, marginTop: 8 }}>Ref: {live.problemRef}</div>}
              {PROBLEMS[live.problem].offer && (
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 14 }}>
                  <button type="button" onClick={() => openWaitlist(`call-${live.problem}`)} style={{ minHeight: 44, padding: "0 18px", borderRadius: 999, border: "none", background: t.btnBg, color: t.btnText, font: "inherit", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                    Book a walkthrough
                  </button>
                  {onMessaging ? (
                    <button type="button" onClick={onMessaging} style={{ minHeight: 44, padding: "0 18px", borderRadius: 999, border: `1px solid ${t.glassLine}`, color: t.text, fontSize: 14, fontWeight: 500 , background: "transparent", cursor: "pointer" }}>
                      Try the messaging demo
                    </button>
                  ) : (
                    <Link to="/try" style={{ display: "inline-flex", alignItems: "center", minHeight: 44, padding: "0 18px", borderRadius: 999, border: `1px solid ${t.glassLine}`, color: t.text, fontSize: 14, fontWeight: 500 }}>
                      Try the messaging demo
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}

          <div style={{ marginTop: 32, paddingTop: 24, borderTop: `1px solid ${t.glassLine}` }}>
            <div style={{ textAlign: "center", fontFamily: mono, fontSize: 12, fontWeight: 500, letterSpacing: ".1em", color: t.text3 }}>THINGS YOU CAN ASK</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 10, marginTop: 14 }}>
              {ASK[lang].map(([k, label]) => (
                <div key={k} style={{ textAlign: "left", padding: "14px 16px", borderRadius: 16, ...glass, color: t.text, fontSize: 14 }}>
                  <span style={{ display: "block", fontFamily: mono, fontSize: 11, fontWeight: 500, letterSpacing: ".06em", color: t.text3 }}>{k}</span>
                  <span lang={/[ऀ-ॿ]/.test(label) ? "hi" : undefined} style={{ display: "block", marginTop: 4 }}>“{label}”</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 24, padding: "20px 22px", borderRadius: 20, ...glass }}>
            <div style={{ fontFamily: mono, fontSize: 12, fontWeight: 500, letterSpacing: ".1em", color: t.text3 }}>HOW VERIFICATION WORKS</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 18, marginTop: 14, textAlign: "left" }}>
              {VERIFY.map((v) => (
                <div key={v.k}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{v.k}</div>
                  <div style={{ fontSize: 13, color: t.text2, marginTop: 4 }}>{v.d}</div>
                </div>
              ))}
            </div>
          </div>

          {live.trialEnded && (
            <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", padding: "18px 22px", borderRadius: 20, background: t.btnBg, color: t.btnText }}>
              <div>
                <div style={{ fontWeight: 600 }}>That was your {limitS} seconds.</div>
                <div style={{ fontSize: 14, opacity: 0.75 }}>Hear the agent on your own claims, in your members’ languages.</div>
              </div>
              <button type="button" onClick={() => openWaitlist("call-trial-ended")} style={{ minHeight: 44, padding: "0 18px", borderRadius: 999, border: "none", background: t.btnText, color: t.btnBg, font: "inherit", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                Book a walkthrough
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
