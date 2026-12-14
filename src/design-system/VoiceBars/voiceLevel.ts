// Gooclaim Design System · VoiceBars. Change it there first, then run scripts/sync.py.

/**
 * Turns a raw loudness reading into the level a person sees.
 *
 * Raw loudness is never zero in a real room: a fan or a cheap microphone holds it up,
 * and a soft voice on one microphone reads lower than an empty room on another. So
 * silence is learned: it is the quietest reading of the last few seconds (speech dips
 * between words, a fan does not), and only what rises above it counts. A voice shows at
 * once and settles softly.
 *
 * Any call engine fits, as long as its reading is the mean over the voice range, 0 to 1:
 * ElevenLabs' getInputVolume / getOutputVolume, or an AnalyserNode's
 * getByteFrequencyData over 255. On that scale normal speech is about 0.25 and a soft
 * voice about 0.13.
 */

/** The quietest reading is looked for in this many pieces of this long: 2.5 seconds. */
const PIECES = 5;
const PIECE_MS = 500;
/** Louder than this is never taken for silence, even if it does not dip. */
const LOUDEST_SILENCE = 0.3;
/** Above silence by this much before anything shows, and full height this far above it. */
const GATE = 0.03;
const SPAN = 0.22;
/** Time to follow a rise, and a fall, in ms. */
const ATTACK_MS = 40;
const RELEASE_MS = 160;

/** One meter per sound (the caller's microphone, the agent's voice), kept for the whole call. Call it every frame. */
export function createVoiceLevel(): (raw: number, elapsedMs: number) => number {
  let quietest: number[] = [Infinity];
  let pieceMs = 0;
  let level = 0;
  return (raw, elapsedMs) => {
    // Exactly zero is "no sound data", not a quiet room: it teaches nothing about silence.
    if (raw > 0) {
      pieceMs += elapsedMs;
      if (pieceMs >= PIECE_MS) {
        pieceMs = 0;
        quietest = [Infinity, ...quietest].slice(0, PIECES);
      }
      quietest[0] = Math.min(quietest[0], raw);
    }
    const silence = Math.min(LOUDEST_SILENCE, ...quietest);
    const heard = raw > 0 ? Math.min(1, Math.max(0, (raw - silence - GATE) / SPAN)) : 0;
    level += (heard - level) * (1 - Math.exp(-elapsedMs / (heard > level ? ATTACK_MS : RELEASE_MS)));
    return level;
  };
}
