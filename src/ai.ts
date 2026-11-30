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
then [FATAL] and [ERROR] blocks with context, then [END OF LOG], then collapsed [WARNINGS].
Rules:
- FATAL and ERROR lines matter far more than warnings. Repeated warnings are usually noise.
- If the counts show any fatal or error lines, never say that no errors occurred.
- Only state what the lines show. If the cause is not proven by the log, say what is uncertain.
- Cite line numbers for every claim.
Reply in this exact format, plain text, at most 140 words:

SUMMARY: one sentence on what went wrong.
TOP ISSUES:
- <issue> (line N)
- <issue> (line N)
LIKELY FIRST FAILURE: line N, and how it led to the rest.
NOISE: one short sentence on what can be ignored, or "none".`;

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

CASE (the quick diagnosis plus the key log lines, chosen and possibly edited by the user):
${packet}
${context ? `\nEXTRA CONTEXT FROM THE USER: ${context}\n` : ''}
Answer in plain text with these headings, under 260 words:
WHAT THE LOG SHOWS: facts only, with line numbers.
POSSIBLE CAUSES: two or three explanations that fit the evidence, one line each.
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
