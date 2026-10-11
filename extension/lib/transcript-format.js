/**
 * 把字幕/转写片段格式化成带时间戳的文稿。
 * 从已删除的语音识别模块里留下的纯函数；不再过滤幻觉，也不发起网络请求。
 */
import { formatTime } from "./prompts.js";

function normLine(text) {
  return String(text || "").replace(/\s+/g, " ").trim();
}

export function rollingDelta(prev, next) {
  const a = normLine(prev);
  const b = normLine(next);
  if (!b) return "";
  if (!a) return b;
  if (a === b) return "";
  if (b.startsWith(a)) return b.slice(a.length).trim();
  if (a.startsWith(b) || a.endsWith(b) || a.includes(b)) return "";
  const minChars = /[\u4e00-\u9fff]/.test(a + b) ? 2 : 4;
  const max = Math.min(a.length, b.length);
  for (let n = max; n >= minChars; n -= 1) {
    if (b.startsWith(a.slice(-n))) return b.slice(n).trim();
  }
  const at = a.split(" ");
  const bt = b.split(" ");
  if (at.length >= 2 && bt.length >= 2) {
    for (let k = Math.min(at.length, bt.length); k >= 2; k -= 1) {
      if (at.slice(-k).join(" ") === bt.slice(0, k).join(" ")) return bt.slice(k).join(" ");
    }
  }
  return b;
}

export function collapseRollingCues(cues) {
  const out = [];
  let prev = "";
  for (const cue of Array.isArray(cues) ? cues : []) {
    const raw = normLine(cue?.text);
    const added = rollingDelta(prev, raw);
    if (raw) prev = raw;
    if (!added) continue;
    out.push({ ...cue, text: added });
  }
  return out;
}

export function formatTranscript(segments, offset = 0) {
  const cues = collapseRollingCues((segments || [])
    .map((s) => {
      const start = Math.max(0, (Number(s.start) || 0) + Number(offset || 0));
      const endRaw = Number(s.end);
      return {
        start,
        end: Number.isFinite(endRaw) ? Math.max(0, endRaw + Number(offset || 0)) : undefined,
        text: String(s.text || "").replace(/\s+/g, " ").trim(),
      };
    })
    .filter((c) => c.text));
  const text = cues.map((c) => `[${formatTime(c.start)}] ${c.text}`).join("\n");
  return {
    status: cues.length ? "ready" : "missing",
    cues,
    text,
  };
}
