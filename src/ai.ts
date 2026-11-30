// All AI calls go through Firebase AI Logic hybrid inference, as the
// hackathon rules require.
import { getGenerativeModel, InferenceMode, type GenerativeModel } from 'firebase/ai';
import { ai } from './firebase';

const CLOUD_MODEL = import.meta.env.VITE_CLOUD_MODEL || 'gemini-3.5-flash-lite';

// One model instance per inference mode, as the Firebase docs recommend.
const models = new Map<InferenceMode, GenerativeModel>();

function modelFor(mode: InferenceMode): GenerativeModel {
  let model = models.get(mode);
  if (!model) {
    model = getGenerativeModel(ai, { mode, inCloudParams: { model: CLOUD_MODEL } });
    models.set(mode, model);
  }
  return model;
}

export interface HybridResult {
  text: string;
  /** "on_device" or "in_cloud" (from Firebase AI Logic). */
  source: string;
}

async function run(prompt: string, mode: InferenceMode, onChunk: (t: string) => void): Promise<HybridResult> {
  const result = await modelFor(mode).generateContentStream(prompt);
  let text = '';
  for await (const chunk of result.stream) {
    text += chunk.text();
    onChunk(text);
  }
  const response = await result.response;
  return { text, source: response.inferenceSource ?? 'unknown' };
}

const TRIAGE_RULES = `You are LogLens, a careful assistant that helps people understand error logs.
Write for a beginner: plain words, explain any jargon briefly.
The evidence below was selected from a longer log. It starts with FULL LOG counts for the whole log,
then KEY LINES in original order (>>FATAL>> and >>ERROR>> mark detected failures), then collapsed
WARNINGS that repeat elsewhere in the log.
Rules:
- The first ERROR is often a symptom. A WARNING that comes before it can be the real first clue
  (for example a stale timestamp, a dropped frame, a lost connection). Read the lines in order.
- Each numbered line happened once unless it says "repeated Nx". Do not call lines duplicates unless they are.
- Only call a warning noise if you can say why it is unrelated to the failure.
- If the counts show any fatal or error lines, never say that no errors occurred.
- Use the log's own words for the outcome. Do not say "crash" if the log shows a controlled stop,
  cancellation, abort, safe stop or surfacing. Say what the system actually did.
- Only state what the lines show. Say what is uncertain. Cite line numbers for every claim.
- If USER EXPECTED / WHAT HAPPENED INSTEAD are given, explain the gap between them. The program may
  have finished with no errors but produced the wrong result; then point to the lines that explain it.
- If the log mixes sources (e.g. "browser |" and "api |" prefixes), keep them apart and link events only
  through a shared ID (request ID, job ID, frame ID). Call timestamp-only links tentative.
Reply in this exact format, plain text, at most 160 words:

SUMMARY: one sentence on what happened and how the run ended.
FIRST REPORTED ERROR: line N, what it says.
EARLIEST RELEVANT CLUE: line N, and how it connects to the error (may be the same line).
HOW IT UNFOLDED: the chain of events with line numbers, in order.
DID IT RECOVER: yes or no, with the line that shows it.
NOISE: lines that are unrelated and why, or "none".`;

/**
 * Step 1, quick diagnosis. Where it runs is decided by the app, never silently:
 * - "device": ONLY_ON_DEVICE, so the log cannot leave the machine.
 * - "cloud": ONLY_IN_CLOUD, used only after the user has reviewed and approved
 *   the exact excerpt (when Gemini Nano is unavailable).
 * Only the selected evidence is sent, never the full log.
 */
export function triage(excerpt: string, where: 'device' | 'cloud', onChunk: (t: string) => void) {
  const prompt = `${TRIAGE_RULES}\n\nEVIDENCE:\n${excerpt}`;
  return run(prompt, where === 'device' ? InferenceMode.ONLY_ON_DEVICE : InferenceMode.ONLY_IN_CLOUD, onChunk);
}

/**
 * Step 2, deep dive. Prefers the cloud for stronger reasoning and falls back to
 * on-device if the cloud is unreachable. Only the text the user saw and edited
 * in the deep-dive box is sent.
 */
export function deepDive(packet: string, context: string, onChunk: (t: string) => void) {
  const prompt = `You are a senior software and robotics engineer helping someone debug from a log.
Be rigorous: separate what the log proves from what is a hypothesis. Do not give percentages or confidence numbers.
If the evidence cannot tell causes apart, say so plainly.

CASE (the quick diagnosis plus the log evidence the user approved, possibly redacted):
${packet}
${context ? `\nEXTRA CONTEXT FROM THE USER: ${context}\n` : ''}
Answer in plain text with these headings, under 260 words:
WHAT THE LOG SHOWS: facts only, with line numbers.
POSSIBLE CAUSES: two or three explanations that fit the evidence, one line each. Consider timing and clock problems where timestamps are involved.
NEXT CHECK: the single most useful check or command that tells those causes apart, and what each result would mean.
IF CONFIRMED: the most likely fix for each cause, one line each.`;
  return run(prompt, InferenceMode.PREFER_IN_CLOUD, onChunk);
}

/** Reports whether Chrome's built-in Gemini Nano is ready on this machine. */
export async function onDeviceStatus(): Promise<string> {
  const LM = (globalThis as unknown as { LanguageModel?: { availability: () => Promise<string> } }).LanguageModel;
  if (!LM) return 'unsupported';
  try {
    return await LM.availability(); // "available" | "downloadable" | "downloading" | "unavailable"
  } catch {
    return 'unavailable';
  }
}
