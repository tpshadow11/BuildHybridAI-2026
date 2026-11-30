import { triage, deepDive, onDeviceStatus } from './ai';
import { digest, type LogDigest } from './logparse';
import { escapeHtml, renderAnswer } from './render';
import { SAMPLES } from './sample';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const logEl = $<HTMLTextAreaElement>('log');
const statsEl = $<HTMLDivElement>('stats');
const strictEl = $<HTMLInputElement>('strict');
const triageBtn = $<HTMLButtonElement>('triage');
const deepBtn = $<HTMLButtonElement>('deep');
const summaryEl = $<HTMLTextAreaElement>('summary');
const contextEl = $<HTMLInputElement>('context');

let current: LogDigest | null = null;

function sourceLabel(el: HTMLElement, source: string) {
  el.className = 'badge ' + source;
  el.textContent = source === 'on_device' ? 'On-device · Gemini Nano' : source === 'in_cloud' ? 'Cloud · Gemini' : '';
}

function updateStats() {
  const text = logEl.value;
  if (!text.trim()) {
    statsEl.innerHTML = '';
    current = null;
    return;
  }
  current = digest(text);
  const { totalLines, counts, excerpt } = current;
  statsEl.innerHTML =
    `<span>${totalLines} lines</span>` +
    `<span class="fatal">${counts.FATAL} fatal</span>` +
    `<span class="error">${counts.ERROR} errors</span>` +
    `<span class="warn">${counts.WARN} warnings</span>` +
    `<span>${excerpt.length.toLocaleString()} chars sent to AI</span>`;
}

function renderFindings() {
  if (!current) return;
  $('findingsCard').hidden = current.findings.length === 0;
  $('findings').innerHTML = current.findings
    .map((f) => `<li id="L${f.line}" class="${f.level.toLowerCase()}"><span class="ln">${f.line}</span><span class="lvl">${f.level}</span><code>${escapeHtml(f.text)}</code></li>`)
    .join('');
}

async function showNanoStatus() {
  const status = await onDeviceStatus();
  const el = $('nano');
  const labels: Record<string, string> = {
    available: 'Gemini Nano ready on this device',
    downloadable: 'Gemini Nano can be downloaded (runs on first use)',
    downloading: 'Gemini Nano downloading…',
    unavailable: 'Gemini Nano unavailable: cloud fallback',
    unsupported: 'Built-in AI off: enable it in chrome://flags',
  };
  el.textContent = labels[status] ?? status;
  el.className = 'pill ' + (status === 'available' ? 'ok' : status.startsWith('download') ? 'mid' : 'off');
}

logEl.addEventListener('input', updateStats);

const sampleEl = $<HTMLSelectElement>('sample');
for (const s of SAMPLES) sampleEl.add(new Option(s.label, s.id));
sampleEl.addEventListener('change', () => {
  const s = SAMPLES.find((x) => x.id === sampleEl.value);
  if (!s) return;
  logEl.value = s.log;
  updateStats();
  sampleEl.value = '';
});

$<HTMLInputElement>('file').addEventListener('change', async (e) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  logEl.value = await file.text(); // read locally, never uploaded
  updateStats();
});

triageBtn.addEventListener('click', async () => {
  updateStats();
  if (!current) return;
  renderFindings();
  const out = $('triageOut');
  $('triageCard').hidden = false;
  $('deepCard').hidden = true;
  out.textContent = 'Reading your log on-device…';
  $('triageSource').textContent = '';
  triageBtn.disabled = true;
  try {
    // Gemini Nano sometimes echoes the prompt's log section; hide it.
    const clean = (t: string) => t.split(/\n\s*LOG LINES:/)[0].trimEnd();
    const { text: raw, source } = await triage(current.excerpt, strictEl.checked, (t) => (out.innerHTML = renderAnswer(clean(t))));
    const text = clean(raw);
    out.innerHTML = renderAnswer(text);
    sourceLabel($('triageSource'), source);
    summaryEl.value = text.trim();
    $('deepOut').innerHTML = '';
    $('deepSource').textContent = '';
    $('deepCard').hidden = false;
  } catch (err) {
    out.innerHTML = strictEl.checked
      ? 'Gemini Nano isn\'t available here, and strict private mode blocks the cloud. Turn on "Gemma 4 for Built-in AI" in chrome://flags, or turn strict mode off.'
      : 'Something went wrong: ' + escapeHtml(String(err));
  } finally {
    triageBtn.disabled = false;
  }
});

deepBtn.addEventListener('click', async () => {
  const out = $('deepOut');
  out.textContent = 'Asking cloud Gemini…';
  deepBtn.disabled = true;
  try {
    const { source } = await deepDive(summaryEl.value, contextEl.value.trim(), (t) => (out.innerHTML = renderAnswer(t)));
    sourceLabel($('deepSource'), source);
  } catch (err) {
    out.innerHTML = 'Something went wrong: ' + escapeHtml(String(err));
  } finally {
    deepBtn.disabled = false;
  }
});

// Clicking "line N" in an answer jumps to that flagged line.
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest('a.lineref') as HTMLAnchorElement | null;
  if (!a) return;
  const target = document.getElementById('L' + a.dataset.line);
  if (target) {
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.add('flash');
    setTimeout(() => target.classList.remove('flash'), 1200);
  }
});

showNanoStatus();
