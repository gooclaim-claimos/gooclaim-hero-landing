import { makeTheme } from "@/theme/theme";

/**
 * The colour stops of a glow that fades out on an ease-in-out curve. A plain
 * two-stop fade drops at one speed and stops dead, which the eye reads as an edge.
 */
const EASE: [at: number, strength: number][] = [[0, 100], [0.19, 93], [0.34, 80], [0.47, 64], [0.57, 49], [0.65, 37], [0.73, 26], [0.8, 16], [0.87, 8], [0.94, 2], [1, 0]];
const fade = (color: string, end: number) => EASE.map(([at, k]) => `color-mix(in srgb, ${color} ${k}%, transparent) ${+(at * end).toFixed(1)}%`).join(", ");

/** A round glow: `color` at the centre, gone at 65%. */
export const glow = (color: string) => `radial-gradient(circle, ${fade(color, 65)})`;

const wash = (a: string, b: string, base: string) =>
  `radial-gradient(80% 90% at 12% 15%, ${fade(a, 60)}), radial-gradient(70% 80% at 92% 88%, ${fade(b, 60)}), ${base}`;

/** The homepage's own token pairs, as the design tunes them. */
const theme = makeTheme("home", {
  bg: ["#FAFAF9", "#07090F"],
  surface: ["#FFFFFF", "#0F131C"],
  surface2: ["#F2F1EF", "#151A25"],
  border: ["#E7E5E4", "#232A38"],
  text: ["#0C0A09", "#F5F5F4"],
  text2: ["#57534E", "#A8A29E"],
  text3: ["#78716C", "#8C8783"],
  btnBg: ["#0C0A09", "#F5F5F4"],
  btnText: ["#FAFAF9", "#0C0A09"],
  annBg: ["#0C0A09", "#151A25"],
  annText: ["#E7E5E4", "#D6D3D1"],
  ctaBg: ["#0C0A09", "#0F131C"],
  blue: ["#4338CA", "#A5B4FC"],
  blueSoft: ["#EEF2FF", "rgba(99,102,241,.16)"],
  green: ["#047857", "#6EE7B7"],
  greenSoft: ["#ECFDF5", "rgba(16,185,129,.14)"],
  amber: ["#B45309", "#FCD34D"],
  amberSoft: ["#FFFBEB", "rgba(245,158,11,.14)"],
  violetSoft: ["#F5F3FF", "rgba(139,92,246,.16)"],
  violet: ["#6D28D9", "#C4B5FD"],
  red: ["#B91C1C", "#FCA5A5"],
  brand: ["#1D4ED8", "#60A5FA"],
  brandSoft: ["#E8EEFE", "rgba(96,165,250,.14)"],
  brandGrad: ["linear-gradient(90deg, #1D4ED8 0%, #0891B2 100%)", "linear-gradient(90deg, #60A5FA 0%, #22D3EE 100%)"],
  track: ["#E2E0DD", "#262D3B"],
  cardShadow: ["0 1px 2px rgba(12,10,9,.04), 0 30px 80px rgba(30,58,138,.16)", "0 0 0 1px rgba(255,255,255,.02), 0 30px 80px rgba(0,0,0,.55)"],
  stageBase: ["#F3F5FA", "#0A0E17"],
  stageLine: ["#E4E8F1", "#1E2533"],
  stageShadow: ["0 1px 2px rgba(12,10,9,.04), 0 40px 120px rgba(30,58,138,.10)", "0 40px 120px rgba(0,0,0,.6)"],
  meshA: [glow("rgba(147,197,253,.70)"), glow("rgba(59,130,246,.42)")],
  meshB: [glow("rgba(165,243,252,.70)"), glow("rgba(34,211,238,.26)")],
  meshC: [glow("rgba(221,214,254,.70)"), glow("rgba(167,139,250,.24)")],
  glass: ["rgba(255,255,255,.55)", "rgba(255,255,255,.05)"],
  glassStrong: ["rgba(255,255,255,.82)", "rgba(15,19,28,.78)"],
  glassLine: ["rgba(12,10,9,.08)", "rgba(255,255,255,.10)"],
  floatShadow: ["0 20px 50px rgba(30,58,138,.12)", "0 20px 50px rgba(0,0,0,.45)"],
  softShadow: ["0 1px 2px rgba(12,10,9,.03), 0 12px 32px rgba(30,58,138,.06)", "none"],
  // A card on a coloured panel throws a shadow in that panel's colour, not grey.
  shadowMembers: ["0 24px 60px rgba(67,56,202,.20)", "0 24px 60px rgba(8,8,32,.60)"],
  shadowOrion: ["0 24px 60px rgba(4,120,87,.20)", "0 24px 60px rgba(2,20,14,.60)"],
  shadowCompliance: ["0 24px 60px rgba(154,52,18,.18)", "0 24px 60px rgba(26,12,4,.60)"],
  slabShadow: ["0 24px 50px rgba(30,58,138,.16)", "0 24px 50px rgba(0,0,0,.45)"],
  // Inline `dark ? a : b` values in the design, made tokens.
  done: ["#059669", "#34D399"],
  doneFg: ["#FFFFFF", "#07090F"],
  hotBg: ["#FEF2F2", "rgba(239,68,68,.08)"],
  hotBorder: ["#FECACA", "rgba(239,68,68,.35)"],
  amberBg: ["#FFFBEB", "rgba(245,158,11,.16)"],
  redBg: ["#FEF2F2", "rgba(239,68,68,.16)"],
  panelMembers: [wash("#C7D2FE", "#FBCFE8", "#EEF0FB"), wash("rgba(99,102,241,.45)", "rgba(236,72,153,.26)", "#0D111E")],
  panelOrion: [wash("#A7F3D0", "#BFDBFE", "#ECF7F2"), wash("rgba(16,185,129,.40)", "rgba(59,130,246,.24)", "#0A1411")],
  panelCompliance: [wash("#FED7AA", "#FECACA", "#FBF3EA"), wash("rgba(249,115,22,.38)", "rgba(239,68,68,.22)", "#160F0A")],
  // The hero's Claim OS diagram.
  osDot: ["rgba(87,83,78,.18)", "rgba(148,163,184,.16)"],
  osWire: ["rgba(87,83,78,.16)", "rgba(148,163,184,.16)"],
  osNode: ["#A8A29E", "#3A4254"],
  osHalo: ["rgba(29,78,216,.14)", "rgba(96,165,250,.18)"],
  osGlass: ["rgba(255,255,255,.86)", "rgba(15,19,28,.78)"],
  osTile: ["#F2F1EF", "#1B2130"],
  osFloat: ["0 12px 32px rgba(30,58,138,.08)", "0 12px 32px rgba(0,0,0,.40)"],
  osAura: ["conic-gradient(from 0deg, #93C5FD, #A5F3FC, rgba(165,243,252,0), #C7D2FE, #93C5FD)", "conic-gradient(from 0deg, #2563EB, #22D3EE, rgba(34,211,238,0), #6366F1, #2563EB)"],
  osAuraOp: ["0.9", "0.55"],
  osCoreShadow: ["0 24px 60px rgba(29,78,216,.18)", "0 24px 60px rgba(37,99,235,.35)"],
  osGrad: ["linear-gradient(90deg, #1D4ED8 0%, #0E7FBF 55%, #0891B2 100%)", "linear-gradient(90deg, #7AA5FF 0%, #38BDF8 55%, #22D3EE 100%)"],
  osPlay: ["#1D4ED8", "#2563EB"],
  osBlue: ["#1D4ED8", "#93C5FD"],
  osBlueSoft: ["#EEF3FF", "rgba(96,165,250,.14)"],
  osGreen: ["#047857", "#34D399"],
  osCyan: ["#0E7490", "#67E8F9"],
  osCyanSoft: ["#ECFEFF", "rgba(34,211,238,.12)"],
  panelVoice: [wash("#DDD6FE", "#BAE6FD", "#F1EEF9"), wash("rgba(139,92,246,.42)", "rgba(14,165,233,.24)", "#0E0C19")],
});

export const t = theme.t;

export const homeCss =
  theme.css +
  // Early-access bar + header above the hero; the hero fills the rest of the screen.
  `.gc-home{--gc-chrome:108px}[data-ann="off"] .gc-home{--gc-chrome:66px}` +
  // Nothing that moves past the edge (the slider's give) may widen the page on a phone.
  `.gc-home{overflow-x:clip}` +
  `.gc-home a{color:inherit;text-decoration:none}` +
  `.gc-home a:hover{opacity:.75}` +
  // A small pill keeps its look and gets a finger-sized area around it.
  `.gc-home .gc-hit{position:relative}.gc-home .gc-hit::after{content:"";position:absolute;inset:-6px -4px}` +
  // Section headings wipe in from behind an edge as the section arrives (useReveal adds the classes).
  `.gc-home .gc-reveal h2{clip-path:inset(-10% -5% 100% -5%);transform:translateY(.35em)}` +
  `.gc-home .gc-reveal.gc-in h2{clip-path:inset(-10% -5% -25% -5%);transform:none;transition:clip-path .9s var(--gc-ease) .1s,transform .9s var(--gc-ease) .1s}` +
  // A button's words stay on one line.
  `.gc-home button,.gc-home .gc-btn{white-space:nowrap}` +
  `.gc-home button{font:inherit;cursor:pointer}` +
  // Machine text (claim numbers, hashes): digits line up and a zero never reads as an O.
  `.gc-home .gc-data{font-variant-numeric:tabular-nums slashed-zero}` +
  `@media (max-width:860px){.gc-home .gc-hide-sm{display:none!important}}` +
  // The trust strip is a pill on one line; once it wraps it becomes a rounded card.
  `@media (max-width:860px){.gc-home .gc-trust{border-radius:24px!important;padding:22px!important;gap:16px!important}.gc-home .gc-trust-items{gap:10px 20px!important;font-size:16px!important}}` +
  `@keyframes gcDrift{0%{transform:translate(0,0)}50%{transform:translate(40px,-24px)}100%{transform:translate(0,0)}}` +
  `@keyframes gcBar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}` +
  `@keyframes gcFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}`;

/** Every button that is not "Book a walkthrough": quiet, so the page has one primary action. */
export const quietPill = { background: t.surface, color: t.text, border: `1px solid ${t.border}`, borderRadius: 999, fontWeight: 500, whiteSpace: "nowrap" } as const;

export const mono = "'JetBrains Mono', monospace";
