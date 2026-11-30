import type { InferenceMode } from 'firebase/ai';
import { ask } from './ai';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const modeEl = $<HTMLSelectElement>('mode');
const promptEl = $<HTMLTextAreaElement>('prompt');
const sendEl = $<HTMLButtonElement>('send');
const sourceEl = $<HTMLParagraphElement>('source');
const outputEl = $<HTMLPreElement>('output');

sendEl.addEventListener('click', async () => {
  sendEl.disabled = true;
  outputEl.textContent = '';
  sourceEl.textContent = 'Thinking...';
  try {
    const { source } = await ask(
      promptEl.value,
      modeEl.value as InferenceMode,
      (text) => (outputEl.textContent = text),
    );
    sourceEl.textContent =
      source === 'on_device' ? 'Answered on your device (Gemini Nano)' :
      source === 'in_cloud' ? 'Answered in the cloud (Gemini)' : 'Answered';
  } catch (err) {
    sourceEl.textContent = 'Something went wrong';
    outputEl.textContent = String(err);
  } finally {
    sendEl.disabled = false;
  }
});
