// Reads Claude Code's /usage screen (AFT-85).
//
// Claude Code has no machine-readable way to ask for plan usage, so afterterm starts a
// hidden Claude Code, types /usage and reads the screen (usage-reader.ts). This module is the
// pure half: it turns the rows of that screen into numbers. No Electron, no node-pty, so it is
// unit-tested with plain Node (src/usage-screen.test.ts) against screens captured from a real
// Claude Code 2.1.322 on 2026-11-12.
//
// The screen has two parts that arrive at different times: the limits (about 4 seconds after
// launch) and, a few seconds later, the breakdown ("What's contributing to your usage?"), which
// says "Scanning local sessions…" until it is ready. Both are parsed from whatever is on screen,
// so the caller can show the limits first.

// The card shows what Claude Code shows, in its own words (Aryan, 2026-12-23, AFT-165). The parser
// knows the shape of the screen (blocks of lines, a line ending '51% used', a list under '% of
// usage'), never the wording, so a renamed limit, a new note or a new block still reaches the card.

export type UsageLimit = {
  /** Stable key made from the title: 'current-session', 'current-week-all-models'. */
  id: string;
  /** The title: 'Current session'. */
  title: string;
  /** What Claude Code writes after the title: '2x', 'Up to 2x'. Null when nothing. */
  tag: string | null;
  /** 0 to 100, how much is used. */
  percent: number;
  /** Where the ┃ stands on the bar, 0 to 100: how much of the limit's time has passed. Null when not drawn. */
  marker: number | null;
  /** The lines under the bar: 'Resets 5:10am (Asia/Kolkata) · 4h 5m of 5h', then any others. */
  lines: string[];
};

/** A block of text with no bar, such as an offer or the usage credits. */
export type UsageNotice = { title: string; lines: string[] };

export type UsageTip = { percent: number; text: string };
export type UsageGroup = { title: string; items: { name: string; percent: number }[] };
export type UsageBreakdown = {
  title: string;
  /** The lines between the title and the first tip: 'Last 24h · shares overlap'. */
  lines: string[];
  tips: UsageTip[];
  groups: UsageGroup[];
};

export type ParsedUsage = {
  limits: UsageLimit[];
  /** Blocks above the limits (an offer) and after the breakdown (the usage credits). */
  above: UsageNotice[];
  below: UsageNotice[];
  /** Null until the breakdown has finished scanning (or when the screen has none). */
  breakdown: UsageBreakdown | null;
  /** True while the screen still says "Scanning local sessions". */
  scanning: boolean;
  /** The whole screen as text, set by the reader only when no limit could be recognised (AFT-166). */
  text?: string;
};

export type UsageStatus = 'idle' | 'loading' | 'ready' | 'error';
export type UsageError = 'not-installed' | 'unreadable' | 'timeout' | 'exited';

/** What main sends the renderer (the whole state, every time something changes). */
export type UsageState = {
  status: UsageStatus;
  /** The last numbers read (kept while a refresh runs). */
  usage: ParsedUsage | null;
  /** When `usage` was last completed (the breakdown included), or null. */
  updated: number | null;
  /** Set when status is 'error'. `usage` may still hold the last good numbers. */
  error: UsageError | null;
};

const USED = /(\d{1,3})%\s+used\s*$/;
const GROUP_HEAD = /^(.+?)\s{2,}% of usage$/i;
const BREAKDOWN_HEAD = /^What's contributing\b/i;
/** The row of keys at the bottom of the screen ('d to day · w to week', 'Esc to cancel'). */
const KEYS = /\besc to \w+|^d to (show )?day\b/i;
/** A line Claude Code wrapped is nearly as wide as the screen (110 columns, less its margins). */
const WRAP_AT = 106;

/** Joins a line that was wrapped at the edge of the screen to the one before it. */
function unwrap(rows: readonly string[]): string[] {
  const out: string[] = [];
  let width = 0;
  for (const raw of rows) {
    const t = raw.trim();
    const word = t.split(/\s/, 1)[0];
    if (out.length > 0 && width + 1 + word.length > WRAP_AT) out[out.length - 1] += ' ' + t;
    else out.push(t);
    width = raw.length;
  }
  return out;
}

/** The screen's rows split at the blank ones. Rows of drawing only (no letter or digit) count as blank. */
function toBlocks(lines: readonly string[]): string[][] {
  const out: string[][] = [];
  let current: string[] = [];
  for (const l of lines) {
    if (/[\p{L}\p{N}]/u.test(l)) { current.push(l); continue; }
    if (current.length > 0) out.push(current);
    current = [];
  }
  if (current.length > 0) out.push(current);
  return out;
}

function toLimit(block: readonly string[]): UsageLimit | null {
  const at = block.findIndex((l) => USED.test(l));
  if (at < 1) return null;
  const bar = block[at];
  const [title, ...tag] = block[at - 1].trim().split(/\s+·\s+/);
  const start = bar.search(/\S/);
  const end = bar.search(/\d{1,3}%\s+used\s*$/) - 1; // the bar, then one space, then the number
  const mark = bar.indexOf('┃');
  return {
    id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    title,
    tag: tag.length > 0 ? tag.join(' · ') : null,
    percent: Math.min(100, Number(USED.exec(bar)![1])),
    marker: mark > start && end > start ? Math.round(((mark - start) / (end - start)) * 100) : null,
    lines: unwrap(block.slice(at + 1)),
  };
}

function toNotice(block: readonly string[]): UsageNotice {
  const [title, ...lines] = unwrap(block);
  return { title, lines };
}

export function parseUsageScreen(rows: readonly string[]): ParsedUsage {
  const all = rows.map((r) => r.replace(/\s+$/, ''));
  const out: ParsedUsage = { limits: [], above: [], below: [], breakdown: null, scanning: false };

  // Only what is under the row of tabs belongs to /usage. Without it (a screen still being drawn)
  // the limits are read but no other text is, so the prompt is never taken for a notice.
  const tabs = all.findIndex((l) => /^\s*Settings\s+Status\b/.test(l));
  const lines = all.slice(tabs + 1).filter((l) => !KEYS.test(l.trim()));
  const head = lines.findIndex((l) => BREAKDOWN_HEAD.test(l.trim()));

  for (const block of toBlocks(head < 0 ? lines : lines.slice(0, head))) {
    const limit = toLimit(block);
    if (limit) { if (!out.limits.some((l) => l.id === limit.id)) out.limits.push(limit); continue; }
    // 'Session' is the cost of the hidden Claude Code itself, always zero.
    if (tabs < 0 || /^(Session$|Total cost:|Estimated cost:)/.test(block[0].trim())) continue;
    (out.limits.length > 0 ? out.below : out.above).push(toNotice(block));
  }
  if (head < 0) return out;

  const body = lines.slice(head);
  out.scanning = body.some((l) => /Scanning local sessions/i.test(l));
  const b: UsageBreakdown = { title: body[0].trim(), lines: [], tips: [], groups: [] };
  for (const block of toBlocks(body.slice(1))) {
    const group = GROUP_HEAD.exec(block[0].trim());
    if (group) {
      const items = block.slice(1).flatMap((l) => {
        const row = /^(.+?)\s+(\d{1,3})%$/.exec(l.trim());
        return row ? [{ name: row[1], percent: Number(row[2]) }] : [];
      });
      b.groups.push({ title: group[1], items });
      continue;
    }
    if (/^\s*\d{1,3}%\s/.test(block[0])) {
      for (const l of block) {
        const tip = /^(\d{1,3})%\s+(.+)$/.exec(l.trim());
        if (tip) b.tips.push({ percent: Number(tip[1]), text: tip[2] });
        else b.tips[b.tips.length - 1].text += ' ' + l.trim(); // a tip that wrapped onto a second row
      }
      continue;
    }
    if (/Scanning local sessions/i.test(block[0])) continue;
    // Text before the tips introduces them. Text after them, or a titled block, stands on its own.
    if (b.tips.length === 0 && b.groups.length === 0 && block.length === 1) b.lines.push(...unwrap(block));
    else out.below.push(toNotice(block));
  }
  if (!out.scanning && (b.tips.length > 0 || b.groups.length > 0)) out.breakdown = b;
  return out;
}

/**
 * Everything Claude Code wrote under its tabs, as it stands on the screen: what the card shows when no
 * limit is recognised (AFT-166). Only drawings and the row of keys are left out. Should the row of tabs
 * be gone too, it starts under the typed /usage, or else at the top.
 */
export function usageText(rows: readonly string[]): string {
  const all = rows.map((r) => r.trimEnd());
  let from = all.findIndex((l) => /^\s*Settings\s+Status\b/.test(l));
  if (from < 0) from = all.map((l) => /^\s*[❯>]\s*\/usage$/.test(l)).lastIndexOf(true);
  const lines = all.slice(from + 1)
    // a bar with no number on its row is kept; braille art and ruled lines are not
    .map((l) => (/[\p{L}\p{N}█]/u.test(l) && !KEYS.test(l.trim()) ? l : ''));
  const used = lines.filter(Boolean);
  const indent = Math.min(...used.map((l) => l.search(/\S/)));
  return used.length === 0 ? '' : lines.map((l) => l.slice(indent)).join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
}

export type ReaderStage = 'start' | 'typed' | 'running';

/**
 * What the hidden Claude Code needs next, decided from its screen alone (so it can be tested):
 *  - 'start': answer the one-time "do you trust this folder" question (the default is "No, exit", so
 *    move to "Yes" first and press Enter only once the screen shows Yes selected), then, at the normal
 *    prompt, type /usage;
 *  - 'typed': press Enter once the slash menu lists /usage;
 *  - 'running': nothing more to type.
 * `send` is the keys to type now (or null), `stage` the stage after.
 * The selection pointer is drawn as ❯ or as > depending on the terminal Claude Code thinks it is in.
 */
export function readerStep(stage: ReaderStage, screen: string): { send: string | null; stage: ReaderStage } {
  if (stage === 'start') {
    if (/Yes, I trust this folder/.test(screen) && /No, exit/.test(screen)) {
      return /[❯>]\s*Yes, I trust this folder/.test(screen) ? { send: '\r', stage } : { send: '\x1b[B', stage };
    }
    if (/Try "/.test(screen) && !/No, exit/.test(screen)) return { send: '/usage', stage: 'typed' };
    return { send: null, stage };
  }
  if (stage === 'typed') {
    return /\/usage\s{2,}\S/.test(screen) ? { send: '\r', stage: 'running' } : { send: null, stage };
  }
  return { send: null, stage };
}
