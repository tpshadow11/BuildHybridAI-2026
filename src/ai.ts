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

/**
 * Step 1, triage. Runs on-device. In strict private mode it never falls back
 * to the cloud (ONLY_ON_DEVICE); otherwise it falls back only if Gemini Nano
 * isn't available (PREFER_ON_DEVICE). Either way, only the filtered excerpt
 * is sent, never the full log.
 */
export function triage(excerpt: string, strictPrivate: boolean, onChunk: (t: string) => void) {
  const prompt = `You are LogLens, a friendly assistant that helps people understand error logs.\nWrite for a beginner: plain words, no jargon without a short explanation.\nBelow are the important lines from a log (line numbers included).
Reply in this exact format, plain text, no more than 120 words:

SUMMARY: one sentence on what went wrong.
TOP ISSUES:
- <issue> (line N)
- <issue> (line N)
- <issue> (line N)
LIKELY FIRST FAILURE: line N, and why it probably caused the rest.

LOG LINES:
${excerpt}`;
  return run(prompt, strictPrivate ? InferenceMode.ONLY_ON_DEVICE : InferenceMode.PREFER_ON_DEVICE, onChunk);
}

/**
 * Step 2, deep dive. Prefers the cloud for stronger reasoning. Only the short
 * triage summary (which the user can see and edit) is sent, not the raw log.
 */
export function deepDive(summary: string, context: string, onChunk: (t: string) => void) {
  const prompt = `You are a senior software and robotics engineer who explains things kindly to beginners.\nThe user's on-device assistant summarized a failing run like this:

${summary}

${context ? `Extra context from the engineer: ${context}\n` : ''}
Give, in under 250 words:
1. Most likely root cause, and how confident you are.
2. Three concrete checks or commands to confirm it.
3. The most likely fix.`;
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
