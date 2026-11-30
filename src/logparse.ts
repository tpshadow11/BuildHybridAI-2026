// Local, non-AI log parsing. Runs instantly in the browser and turns a long,
// noisy log into a small evidence packet for the model.
//
// Evidence selection rules (in priority order, so noise can never crowd out
// the decisive lines):
//   1. Full-log severity counts always go first.
//   2. Every distinct FATAL message, with context.
//   3. Every distinct ERROR message, with context.
//   4. The last lines of the log (how the run ended).
//   5. Repeated warnings, collapsed to one line each with a count and range.
// If a fatal or error group still doesn't fit, the digest says so and the UI
// marks the analysis as incomplete.

export type Level = 'FATAL' | 'ERROR' | 'WARN';

export interface Group {
  level: Level;
  /** Normalized message used for grouping (timestamps and numbers removed). */
  key: string;
  /** First occurrence, as written in the log. */
  text: string;
  count: number;
  first: number; // 1-based line numbers
  last: number;
  lines: number[];
}

export interface LogDigest {
  totalLines: number;
  counts: Record<Level, number>;
  groups: Group[];
  /** Exactly the text sent to the model. */
  excerpt: string;
  /** Fatal/error groups that did not fit in the excerpt. */
  omitted: Group[];
}

const PATTERNS: [Level, RegExp][] = [
  ['FATAL', /\b(FATAL|CRITICAL|panic|Segmentation fault|core dumped|Aborted|terminate called)\b/i],
  ['ERROR', /\b(ERROR|ERR|Exception|Traceback|failed|failure|error:|undefined reference|No such file|not found|timed? ?out|has died|exit code [1-9]|disconnect(ed)?)\b/i],
  // Android logcat style: "11-29 18:21:03.702  8123  8140 E Tag: ..."
  ['ERROR', /^\d\d-\d\d \S+\s+\d+\s+\d+ E /],
  ['WARN', /^\d\d-\d\d \S+\s+\d+\s+\d+ W /],
  ['WARN', /\b(WARN|WARNING|deprecated|retrying|dropped|lost|stale)\b/i],
];

export function classify(line: string): Level | null {
  // An explicit level tag written by the logger wins over keyword guesses.
  const tag = /\[(FATAL|ERROR|WARN|WARNING)\]|\b(FATAL|ERROR|WARNING|WARN)\b(?=\s)/.exec(line);
  if (tag) {
    const t = (tag[1] || tag[2]).toUpperCase();
    if (t === 'FATAL') return 'FATAL';
    if (t === 'ERROR') return 'ERROR';
    if (/\b(FATAL|panic|Segmentation fault|core dumped)\b/i.test(line)) return 'FATAL';
    return 'WARN';
  }
  for (const [level, re] of PATTERNS) if (re.test(line)) return level;
  return null;
}

/** Strips timestamps, pids, hex and numbers so repeated messages group together. */
function normalize(line: string): string {
  return line
    .replace(/\[\d+(\.\d+)?\]/g, '')
    .replace(/\d{2,4}[-/]\d{2}[-/]\d{2,4}[ T]?[\d:.,]*/g, '')
    .replace(/\b\d{1,2}:\d{2}:\d{2}([.,]\d+)?\b/g, '')
    .replace(/0x[0-9a-f]+/gi, '#')
    .replace(/\d+(\.\d+)?/g, '#')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const SEVERITY: Record<Level, number> = { FATAL: 0, ERROR: 1, WARN: 2 };

export function digest(log: string, maxChars = 6000, context = 2, tail = 6): LogDigest {
  const lines = log.split(/\r?\n/);
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const counts: Record<Level, number> = { FATAL: 0, ERROR: 0, WARN: 0 };
  const byKey = new Map<string, Group>();

  lines.forEach((text, i) => {
    const level = classify(text);
    if (!level) return;
    counts[level]++;
    const key = level + '|' + normalize(text);
    const g = byKey.get(key);
    if (g) {
      g.count++;
      g.last = i + 1;
      g.lines.push(i + 1);
    } else {
      byKey.set(key, { level, key, text: text.trim(), count: 1, first: i + 1, last: i + 1, lines: [i + 1] });
    }
  });

  const groups = [...byKey.values()].sort((a, b) => SEVERITY[a.level] - SEVERITY[b.level] || a.first - b.first);
  const distinct = (l: Level) => groups.filter((g) => g.level === l).length;

  const header =
    `FULL LOG: ${lines.length} lines. ${counts.FATAL} fatal (${distinct('FATAL')} distinct), ` +
    `${counts.ERROR} error (${distinct('ERROR')} distinct), ${counts.WARN} warning (${distinct('WARN')} distinct) lines.\n`;

  // Pick which lines to quote, in priority order, within the budget. The
  // picked lines are then printed in their original order so the model can
  // follow the cascade from first failure to final crash.
  const shown = new Set<number>(); // 0-based indexes
  const omitted: Group[] = [];
  const lineCost = (j: number) => String(j + 1).length + lines[j].length + 14;
  let used = header.length + 40;

  const take = (from: number, to: number): boolean => {
    const idx: number[] = [];
    for (let j = Math.max(0, from); j <= Math.min(lines.length - 1, to); j++) if (!shown.has(j)) idx.push(j);
    const cost = idx.reduce((n, j) => n + lineCost(j), 0);
    if (used + cost > maxChars * 0.8) return false; // keep ~20% for the warning summary
    idx.forEach((j) => shown.add(j));
    used += cost;
    return true;
  };

  for (const level of ['FATAL', 'ERROR'] as Level[]) {
    for (const g of groups.filter((x) => x.level === level)) {
      const i = g.first - 1;
      if (shown.has(i)) {
        take(i - context, i + context); // already quoted; add context if it fits
        continue;
      }
      // Full context first; if that doesn't fit, the line alone.
      if (!take(i - context, i + context) && !take(i, i)) omitted.push(g);
    }
  }
  take(lines.length - tail, lines.length - 1); // how the run ended
  if (groups.length === 0) take(lines.length - 40, lines.length - 1);

  const tagOf = (j: number) => {
    const level = classify(lines[j]);
    return level === 'FATAL' ? '>>FATAL>> ' : level === 'ERROR' ? '>>ERROR>> ' : '';
  };
  let quoted = 'KEY LINES (original order; "..." = lines skipped; >>FATAL>> and >>ERROR>> mark detected failures):\n';
  let prev = -2;
  for (const j of [...shown].sort((x, y) => x - y)) {
    if (j !== prev + 1 && j !== 0) quoted += '...\n';
    quoted += `${j + 1}: ${tagOf(j)}${lines[j]}\n`;
    prev = j;
  }
  if (prev !== lines.length - 1) quoted += '...\n';
  const sections: string[] = [quoted];
  used = header.length + quoted.length;

  // Warnings, collapsed: one line per distinct message, most frequent first.
  // Count each line once: leave out warnings already quoted above, and say how
  // many more times a partly quoted warning repeats elsewhere.
  const warns = groups
    .filter((g) => g.level === 'WARN' && g.lines.some((n) => !shown.has(n - 1)))
    .sort((a, b) => b.count - a.count);
  if (warns.length) {
    let body = 'WARNINGS NOT QUOTED ABOVE (collapsed):\n';
    let n = 0;
    for (const g of warns) {
      const rest = g.lines.filter((n) => !shown.has(n - 1));
      const line = rest.length > 1 ? `${rest.length}x more, lines ${rest[0]}-${rest[rest.length - 1]}: ${g.text}` : `${rest[0]}: ${g.text}`;
      if (used + body.length + line.length + 1 > maxChars) {
        body += `... ${warns.length - n} more distinct warnings not shown\n`;
        break;
      }
      body += line + '\n';
      n++;
    }
    if (used + body.length <= maxChars + 120) {
      sections.push(body);
      used += body.length;
    }
  }

  return { totalLines: lines.length, counts, groups, excerpt: header + sections.join(''), omitted };
}
