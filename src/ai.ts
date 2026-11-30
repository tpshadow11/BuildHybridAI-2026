// Hybrid inference helpers. All AI calls in this project go through
// Firebase AI Logic, as the hackathon rules require.
import { getGenerativeModel, InferenceMode, type GenerativeModel } from 'firebase/ai';
import { ai } from './firebase';

const CLOUD_MODEL = import.meta.env.VITE_CLOUD_MODEL || 'gemini-3.5-flash-lite';

// Create one model instance per inference mode, as the Firebase docs recommend.
const models = new Map<InferenceMode, GenerativeModel>();

export function modelFor(mode: InferenceMode): GenerativeModel {
  let model = models.get(mode);
  if (!model) {
    model = getGenerativeModel(ai, {
      mode,
      // Used whenever the request runs in the cloud.
      inCloudParams: { model: CLOUD_MODEL },
    });
    models.set(mode, model);
  }
  return model;
}

export interface HybridResult {
  text: string;
  /** "on_device" or "in_cloud", so the UI can show where the answer came from. */
  source: string;
}

export async function ask(
  prompt: string,
  mode: InferenceMode = InferenceMode.PREFER_ON_DEVICE,
  onChunk?: (textSoFar: string) => void,
): Promise<HybridResult> {
  const model = modelFor(mode);
  const result = await model.generateContentStream(prompt);
  let text = '';
  for await (const chunk of result.stream) {
    text += chunk.text();
    onChunk?.(text);
  }
  const response = await result.response;
  return { text, source: response.inferenceSource ?? 'unknown' };
}
