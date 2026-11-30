import { triage, deepDive, onDeviceStatus } from './ai';
import { digest, type LogDigest, type Group } from './logparse';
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
const reviewText = $<HTMLTextAreaElement>('reviewText');

let current: LogDigest | null = null;
let nanoReady = false;

function sourceLabel(el: HTMLElement, source: string) {
  el.className = 'badge ' + source;
  el.textContent = source === 'on_device' ? 'On-device · Gemini Nano' : source === 'in_cloud' ? 'Cloud · Gemini' : '';
}

/** The main button always says where the analysis will run. */
function updateButton() {
  if (nanoReady) triageBtn.textContent = 'Analyze on-device';
  else if (strictEl.checked) triageBtn.textContent = 'Analyze on-device (Nano needed)';
  else triageBtn.textContent = 'Review excerpt for cloud analysis';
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
    `<span>${excerpt.length.toLocaleString()} chars of evidence for AI</span>`;
}

function renderFindings() {
  if (!current) return;
  $('findingsCard').hidden = current.groups.length === 0;
  $('findings').innerHTML = current.groups
    .map((g) => {
      const repeat = g.count > 1 ? `<span class="rep">×${g.count} · lines ${g.first}–${g.last}</span>` : '';
      const anchors = g.lines.slice(0, 1).map((n) => `id="L${n}"`).join(' ');
      return `<li ${anchors} class="${g.level.toLowerCase()}"><span class="ln">${g.first}</span><span class="lvl">${g.level}</span><code>${escapeHtml(g.text)}${repeat}</code></li>`;
    })
    .join('');
}

/** Key fatal/error lines, so the deep dive can see the evidence and not only the summary. */
function keyLines(groups: Group[]): string {
  const key = groups.filter((g) => g.level !== 'WARN').slice(0, 12);
  const warns = groups.filter((g) => g.level === 'WARN').sort((a, b) => b.count - a.count).slice(0, 3);
  return [
    ...key.map((g) => `${g.first}: ${g.text}${g.count > 1 ? ` [repeated ${g.count}x, lines ${g.first}-${g.last}]` : ''}`),
    ...warns.map((g) => `${g.count}x lines ${g.first}-${g.last}: ${g.text}`),
  ].join('\n');
}

/** Warns when the answer can't be trusted to cover everything that was detected. */
function checkCompleteness(answer: string) {
  if (!current) return;
  const el = $('incomplete');
  const notes: string[] = [];
  if (current.omitted.length) {
    notes.push(
      `Incomplete analysis: ${current.omitted.length} detected fatal/error message(s) didn't fit in the AI's evidence (first at line ${current.omitted[0].first}). Check the flagged lines below.`,
    );
  }
  const serious = current.counts.FATAL + current.counts.ERROR;
  if (serious > 0 && /\bno (actual |real )?(errors?|failures?) (occurred|found|were found)|\bno errors\b/i.test(answer)) {
    notes.push(`The AI said there were no errors, but LogLens detected ${serious} fatal/error line(s). Trust the flagged lines below.`);
  }
  el.hidden = notes.length === 0;
  el.innerHTML = notes.map(escapeHtml).join('<br />');
}

// Gemini Nano sometimes echoes the prompt's evidence section; hide it.
const clean = (t: string) => t.split(/\n\s*(LOG LINES|EVIDENCE):/)[0].trimEnd();

async function runTriage(where: 'device' | 'cloud', excerpt: string) {
  const out = $('triageOut');
  $('triageCard').hidden = false;
  $('deepCard').hidden = true;
  $('incomplete').hidden = true;
  out.textContent = where === 'device' ? 'Reading your log on-device…' : 'Asking cloud Gemini…';
  $('triageSource').textContent = '';
  triageBtn.disabled = true;
  try {
    const { text: raw, source } = await triage(excerpt, where, (t) => (out.innerHTML = renderAnswer(clean(t))));
    const text = clean(raw);
    out.innerHTML = renderAnswer(text);
    sourceLabel($('triageSource'), source);
    checkCompleteness(text);
    summaryEl.value = `DIAGNOSIS:\n${text.trim()}\n\nKEY LOG LINES:\n${keyLines(current!.groups)}`;
    $('deepOut').innerHTML = '';
    $('deepSource').textContent = '';
    $('deepCard').hidden = false;
  } catch (err) {
    out.innerHTML =
      where === 'device'
        ? 'Gemini Nano couldn\'t run here. Turn on "Gemma 4 for Built-in AI" in chrome://flags and relaunch Chrome. The flagged lines below still work.'
        : 'Something went wrong: ' + escapeHtml(String(err));
  } finally {
    triageBtn.disabled = false;
  }
}

async function showNanoStatus() {
  const status = await onDeviceStatus();
  nanoReady = status === 'available';
  const el = $('nano');
  const labels: Record<string, string> = {
    available: 'Gemini Nano ready on this device',
    downloadable: 'Gemini Nano not downloaded yet: cloud needs your approval',
    downloading: 'Gemini Nano downloading…',
    unavailable: 'Gemini Nano unavailable: cloud needs your approval',
    unsupported: 'Built-in AI off: cloud needs your approval',
  };
  el.textContent = labels[status] ?? status;
  el.className = 'pill ' + (nanoReady ? 'ok' : status.startsWith('download') ? 'mid' : 'off');
  updateButton();
}

logEl.addEventListener('input', updateStats);
strictEl.addEventListener('change', updateButton);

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
  $('reviewCard').hidden = true;
  if (nanoReady) return runTriage('device', current.excerpt);
  if (strictEl.checked) {
    $('triageCard').hidden = false;
    $('deepCard').hidden = true;
    $('triageSource').textContent = '';
    $('triageOut').textContent =
      'Strict private mode is on and Gemini Nano isn\'t available, so nothing was sent anywhere. Turn on "Gemma 4 for Built-in AI" in chrome://flags, or turn strict mode off to review a cloud request. The flagged lines below still work.';
    return;
  }
  // No on-device model: show the exact text and wait for the user's approval.
  reviewText.value = current.excerpt;
  $('reviewCard').hidden = false;
  $('reviewCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

$('reviewCancel').addEventListener('click', () => ($('reviewCard').hidden = true));
$('reviewSend').addEventListener('click', () => {
  $('reviewCard').hidden = true;
  runTriage('cloud', reviewText.value);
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
  const n = Number(a.dataset.line);
  const g = current?.groups.find((x) => x.lines.includes(n));
  const target = document.getElementById('L' + (g ? g.first : n));
  if (target) {
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.add('flash');
    setTimeout(() => target.classList.remove('flash'), 1200);
  }
});

updateButton();
showNanoStatus();
