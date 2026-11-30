// Local, non-AI log parsing. Runs instantly in the browser and shrinks a long
// log down to the lines that matter, so the on-device model gets a small,
// focused prompt (Gemini Nano has a limited context window).

export type Level = 'FATAL' | 'ERROR' | 'WARN';

export interface Finding {
  line: number; // 1-based line number in the original log
  level: Level;
  text: string;
}

export interface LogDigest {
  totalLines: number;
  counts: Record<Level, number>;
  findings: Finding[];
  /** The excerpt actually sent to the model: findings plus a little context. */
  excerpt: string;
}

const PATTERNS: [Level, RegExp][] = [
  ['FATAL', /\b(FATAL|CRITICAL|panic|Segmentation fault|core dumped|Aborted|terminate called)\b/i],
  ['ERROR', /\b(ERROR|ERR|Exception|Traceback|failed|failure|error:|undefined reference|No such file|timed? ?out|has died|exit code [1-9]|disconnect(ed)?)\b/i],
  // Android logcat style: "11-29 18:21:03.702  8123  8140 E Tag: ..."
  ['ERROR', /^\d\d-\d\d \S+\s+\d+\s+\d+ E /],
  ['WARN', /^\d\d-\d\d \S+\s+\d+\s+\d+ W /],
  ['WARN', /\b(WARN|WARNING|deprecated|retrying|dropped|lost|stale)\b/i],
];

function classify(line: string): Level | null {
  for (const [level, re] of PATTERNS) if (re.test(line)) return level;
  return null;
}

export function digest(log: string, maxChars = 6000, context = 2): LogDigest {
  const lines = log.split(/\r?\n/);
  const counts: Record<Level, number> = { FATAL: 0, ERROR: 0, WARN: 0 };
  const findings: Finding[] = [];
  const keep = new Set<number>();

  lines.forEach((text, i) => {
    const level = classify(text);
    if (!level) return;
    counts[level]++;
    findings.push({ line: i + 1, level, text: text.trim() });
    // Keep more context around errors than warnings.
    const span = level === 'WARN' ? 0 : context;
    for (let j = Math.max(0, i - span); j <= Math.min(lines.length - 1, i + span); j++) keep.add(j);
  });

  // Fall back to the last lines of the log when nothing matched.
  if (keep.size === 0) for (let j = Math.max(0, lines.length - 40); j < lines.length; j++) keep.add(j);

  let excerpt = '';
  let prev = -2;
  for (const i of [...keep].sort((a, b) => a - b)) {
    const piece = (i !== prev + 1 ? '...\n' : '') + `${i + 1}: ${lines[i]}\n`;
    if (excerpt.length + piece.length > maxChars) {
      excerpt += '... (truncated)\n';
      break;
    }
    excerpt += piece;
    prev = i;
  }

  return { totalLines: lines.length, counts, findings, excerpt };
}
