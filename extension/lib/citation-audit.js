/**
 * Deterministic citation / timestamp audit. No model calls and no I/O.
 * Quote marks follow the answer prompt (〔n〕) plus the bracket forms models
 * actually emit. Timestamps are mm:ss or h:mm:ss, matched to cue ranges with
 * integer-second truncation (floor), so 10.2 still covers 0:10.
 */

const CITE_PATTERNS = [
  /〔\s*(\d+)\s*〕/g,
  /【\s*(\d+)\s*】/g,
  /［\s*(\d+)\s*］/g,
  /〖\s*(\d+)\s*〗/g,
  /（\s*(\d+)\s*）/g,
  /(?<!!)\[\s*(\d+)\s*\](?![(:])/g,
];

const TIME_PATTERN = /(?<![\d:])(\d{1,3}):([0-5]\d)(?::([0-5]\d))?(?![\d:])/g;

function answerSource(markdown) {
  return String(markdown ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/```[\s\S]*$/g, " ")
    .replace(/~~~[\s\S]*$/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
}

function pushUnique(list, seen, value) {
  const key = typeof value === "number" ? `n:${value}` : `s:${value}`;
  if (seen.has(key)) return;
  seen.add(key);
  list.push(value);
}

function timestampSeconds(head, mid, tail) {
  if (tail != null) return head * 3600 + mid * 60 + tail;
  return head * 60 + mid;
}

function cueCoversSecond(cue, seconds) {
  const start = Number(cue?.start);
  if (!Number.isFinite(start)) return false;
  const endNum = Number(cue?.end);
  const end = Number.isFinite(endNum) ? endNum : start;
  const lo = Math.floor(Math.min(start, end));
  const hi = Math.floor(Math.max(start, end));
  return seconds >= lo && seconds <= hi;
}

function cuesSupport(cues, seconds) {
  if (!Array.isArray(cues) || cues.length === 0) return false;
  return cues.some((cue) => cueCoversSecond(cue, seconds));
}

export function auditAnswer({ markdown, quotes, cues } = {}) {
  const source = answerSource(markdown);
  const quoteCount = Array.isArray(quotes) ? quotes.length : 0;
  const badQuotes = [];
  const badTimes = [];
  const seen = new Set();

  for (const pattern of CITE_PATTERNS) {
    pattern.lastIndex = 0;
    for (const match of source.matchAll(pattern)) {
      const n = Number(match[1]);
      if (!Number.isInteger(n) || n < 1 || n > quoteCount) pushUnique(badQuotes, seen, n);
    }
  }

  TIME_PATTERN.lastIndex = 0;
  for (const match of source.matchAll(TIME_PATTERN)) {
    const tail = match[3] == null ? null : Number(match[3]);
    const seconds = timestampSeconds(Number(match[1]), Number(match[2]), tail);
    if (!cuesSupport(cues, seconds)) pushUnique(badTimes, seen, match[0]);
  }

  return {
    ok: badQuotes.length === 0 && badTimes.length === 0,
    badQuotes,
    badTimes,
  };
}

const MISS_TITLE = {
  quote: "引用无法核对",
  time: "时间戳无法核对",
};

function applyMiss(el, title) {
  el.dataset.audit = "miss";
  el.classList.add("audit-miss");
  el.setAttribute("title", title);
  el.setAttribute("aria-invalid", "true");
}

export function markAuditMisses(root, audit) {
  if (!root || !audit) return;
  const badQuotes = new Set(audit.badQuotes || []);
  const badTimes = new Set(audit.badTimes || []);
  root.querySelectorAll(".ref").forEach((el) => {
    const n = Number(el.dataset.q);
    if (badQuotes.has(n)) applyMiss(el, MISS_TITLE.quote);
  });
  root.querySelectorAll(".ts").forEach((el) => {
    const stamp = el.dataset.t || "";
    if (badTimes.has(stamp)) applyMiss(el, MISS_TITLE.time);
  });
}
