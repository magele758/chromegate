import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { auditAnswer } from "../lib/citation-audit.js";
import { extractPage } from "../lib/extract.js";

const require = createRequire(import.meta.url);
const { JSDOM } = require("jsdom");

const q = (n) => Array.from({ length: n }, (_, i) => ({ text: `段落${i + 1}` }));
const cue = (start, end) => (end == null ? { start } : { start, end });

function sameMembers(actual, expected, label) {
  assert.deepEqual([...actual].sort(), [...expected].sort(), label);
}

const fixtures = [
  { name: "fabricated 〔99〕", markdown: "见〔99〕。", quotes: q(2), cues: [cue(0, 30)], badQuotes: [99], badTimes: [] },
  { name: "〔0〕 out of range", markdown: "见〔0〕。", quotes: q(2), cues: [cue(0, 30)], badQuotes: [0], badTimes: [] },
  { name: "99:59 outside cues", markdown: "跳到 99:59。", quotes: q(1), cues: [cue(0, 30)], badQuotes: [], badTimes: ["99:59"] },
  { name: "no cues fabricated 01:23", markdown: "编造 01:23。", quotes: q(1), cues: [], badQuotes: [], badTimes: ["01:23"] },
  { name: "omitted cues", markdown: "编造 01:23。", quotes: q(1), badQuotes: [], badTimes: ["01:23"] },
  { name: "null cues", markdown: "编造 1:05。", quotes: q(1), cues: null, badQuotes: [], badTimes: ["1:05"] },
  { name: "legal 〔1〕", markdown: "见〔1〕。", quotes: q(1), cues: [cue(0, 10)], badQuotes: [], badTimes: [] },
  { name: "legal 〔2〕 of 2", markdown: "见〔2〕。", quotes: q(2), cues: [cue(0, 10)], badQuotes: [], badTimes: [] },
  { name: "in-cue 1:23", markdown: "位于 1:23。", quotes: q(1), cues: [cue(80, 90)], badQuotes: [], badTimes: [] },
  { name: "floor start 10.2 covers 0:10", markdown: "位于 0:10。", quotes: q(1), cues: [cue(10.2, 12.8)], badQuotes: [], badTimes: [] },
  { name: "floor end 12.8 covers 0:12", markdown: "位于 0:12。", quotes: q(1), cues: [cue(10.2, 12.8)], badQuotes: [], badTimes: [] },
  { name: "0:13 past truncated end", markdown: "位于 0:13。", quotes: q(1), cues: [cue(10.2, 12.8)], badQuotes: [], badTimes: ["0:13"] },
  { name: "h:mm:ss inside cue", markdown: "位于 1:02:03。", quotes: q(1), cues: [cue(3720, 3730)], badQuotes: [], badTimes: [] },
  { name: "h:mm:ss outside cue", markdown: "位于 1:02:03。", quotes: q(1), cues: [cue(0, 60)], badQuotes: [], badTimes: ["1:02:03"] },
  { name: "equivalent 【99】", markdown: "见【99】。", quotes: q(1), cues: [cue(0, 10)], badQuotes: [99], badTimes: [] },
  { name: "equivalent [99]", markdown: "见[99]。", quotes: q(1), cues: [cue(0, 10)], badQuotes: [99], badTimes: [] },
  { name: "equivalent ［0］", markdown: "见［0］。", quotes: q(1), cues: [cue(0, 10)], badQuotes: [0], badTimes: [] },
  { name: "equivalent （3）", markdown: "见（3）。", quotes: q(2), cues: [cue(0, 10)], badQuotes: [3], badTimes: [] },
  { name: "legal 【1】", markdown: "见【1】。", quotes: q(1), cues: [cue(0, 10)], badQuotes: [], badTimes: [] },
  { name: "legal [2]", markdown: "见[2]。", quotes: q(2), cues: [cue(0, 10)], badQuotes: [], badTimes: [] },
  { name: "fenced code is not a claim", markdown: "见〔1〕。\n```\n99:59\n〔99〕\n```\n", quotes: q(1), cues: [cue(0, 10)], badQuotes: [], badTimes: [] },
  { name: "inline stamp without cues", markdown: "见 `01:23`。", quotes: q(1), badQuotes: [], badTimes: ["01:23"] },
  { name: "invalid clock is not a stamp", markdown: "比例 0:99。", quotes: q(1), badQuotes: [], badTimes: [] },
  { name: "mixed legal and fabricated", markdown: "〔1〕〔99〕 1:23 99:59", quotes: q(1), cues: [cue(80, 90)], badQuotes: [99], badTimes: ["99:59"] },
  { name: "point cue floors start", markdown: "1:23 与 1:24", quotes: q(1), cues: [cue(83.4)], badQuotes: [], badTimes: ["1:24"] },
  { name: "exact end second included", markdown: "1:30 与 1:31", quotes: q(1), cues: [cue(0, 90)], badQuotes: [], badTimes: ["1:31"] },
  { name: "markdown link is not a quote", markdown: "见[1](https://example.com/a)。", quotes: [], badQuotes: [], badTimes: [] },
  { name: "duplicate bad quote once", markdown: "〔99〕〔99〕", quotes: q(1), cues: [cue(0, 5)], badQuotes: [99], badTimes: [] },
  { name: "only the overflow index", markdown: "〔1〕〔2〕〔3〕", quotes: q(2), cues: [cue(0, 5)], badQuotes: [3], badTimes: [] },
  { name: "empty answer", markdown: "", quotes: q(1), cues: [cue(0, 5)], badQuotes: [], badTimes: [] },
  { name: "spaced bracket still counts", markdown: "〔 2 〕〔 9 〕", quotes: q(2), cues: [cue(0, 5)], badQuotes: [9], badTimes: [] },
  { name: "missing quotes array", markdown: "〔1〕", badQuotes: [1], badTimes: [] },
];

assert.ok(fixtures.length >= 20, "need at least 20 fixtures");
for (const fixture of fixtures) {
  const result = auditAnswer({
    markdown: fixture.markdown,
    quotes: fixture.quotes,
    cues: fixture.cues,
  });
  sameMembers(result.badQuotes, fixture.badQuotes, `${fixture.name} badQuotes`);
  sameMembers(result.badTimes, fixture.badTimes, `${fixture.name} badTimes`);
  assert.equal(result.ok, fixture.badQuotes.length === 0 && fixture.badTimes.length === 0, `${fixture.name} ok`);
}

const hidden = "隐藏节点的正文不应该进入引用列表。".repeat(3);
const ariaHidden = "无障碍隐藏的正文不应该进入引用列表。".repeat(3);
const visible = "可见段落的正文应该进入引用列表供核对。".repeat(3);
assert.ok(hidden.length >= 40 && hidden.length <= 400);
assert.ok(ariaHidden.length >= 40 && ariaHidden.length <= 400);
assert.ok(visible.length >= 40 && visible.length <= 400);

const pageUrl = "https://example.com/article";
const pageDom = new JSDOM(
  `<main>
    <p style="display:none">${hidden}</p>
    <div aria-hidden="true"><p>${ariaHidden}</p></div>
    <p>${visible}</p>
  </main>`,
  { url: pageUrl, runScripts: "outside-only" },
);
Object.defineProperty(pageDom.window.HTMLElement.prototype, "innerText", {
  get() { return this.textContent; },
});
const pack = await pageDom.window.eval(`(${extractPage.toString()})()`);
pageDom.window.close();
assert.ok(pack.quotes.some((item) => item.text.includes("可见段落")), "visible paragraph enters quotes");
assert.ok(
  pack.quotes.every((item) => !item.text.includes("隐藏节点") && !item.text.includes("无障碍隐藏")),
  "display:none and aria-hidden nodes stay out of quotes",
);

const dom = new JSDOM("<!doctype html><html><body><main id=\"msgs\"></main></body></html>", {
  url: "https://example.com/watch",
  runScripts: "outside-only",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.Node = dom.window.Node;
globalThis.NodeFilter = dom.window.NodeFilter;
globalThis.HTMLElement = dom.window.HTMLElement;
const calls = [];
globalThis.chrome = {
  runtime: { id: "test", getURL: (u) => u, lastError: null, onMessage: { addListener() {} } },
  storage: {
    session: { get: async () => ({}), set: async () => {} },
    local: { get: async () => ({}), set: async () => {} },
    onChanged: { addListener() {} },
  },
  scripting: {
    executeScript: async (opts) => {
      calls.push({ name: opts.func?.name, args: opts.args });
      return [{ result: true }];
    },
  },
  tabs: { get: async (id) => ({ id, url: "https://example.com/watch" }) },
  permissions: {
    contains: async () => true,
    request: async () => true,
    onRemoved: { addListener() {} },
  },
};

const { fillBotBody } = await import("../sidepanel/messages.js");
const { state } = await import("../sidepanel/state.js");
state.tab = { id: 7, url: "https://example.com/watch" };
state.pack = {
  url: "https://example.com/watch",
  quotes: [{ text: "可见段落的正文" }],
  captionsCues: [{ start: 80, end: 90 }],
};

const body = document.createElement("div");
body.className = "body";
document.body.appendChild(body);
fillBotBody(body, "见〔1〕和〔99〕，合法 1:23，编造 99:59。");

const goodRef = body.querySelector('.ref[data-q="1"]');
const badRef = body.querySelector('.ref[data-q="99"]');
const goodTime = body.querySelector('.ts[data-t="1:23"]');
const badTime = body.querySelector('.ts[data-t="99:59"]');
assert.ok(goodRef && badRef && goodTime && badTime, "answer renders quote and timestamp controls");
assert.equal(goodRef.dataset.audit, undefined);
assert.equal(goodTime.dataset.audit, undefined);
assert.equal(badRef.dataset.audit, "miss");
assert.equal(badTime.dataset.audit, "miss");
assert.equal(badRef.classList.contains("audit-miss"), true);
assert.equal(badTime.classList.contains("audit-miss"), true);
assert.equal(badRef.getAttribute("title"), "引用无法核对");
assert.equal(badTime.getAttribute("title"), "时间戳无法核对");
assert.equal(badRef.getAttribute("aria-invalid"), "true");

badRef.click();
badTime.click();
await new Promise((resolve) => setTimeout(resolve, 50));
assert.deepEqual(calls, [], "miss controls do not highlight or seek");

goodRef.click();
goodTime.click();
await new Promise((resolve) => setTimeout(resolve, 50));
assert.ok(calls.some((call) => call.name === "highlightQuote"), "legal quote still highlights");
assert.ok(
  calls.some((call) => call.name === "plVideo" && call.args?.[0] === "seek"),
  "legal timestamp still seeks",
);

calls.length = 0;
state.pack = { url: "https://example.com/watch", quotes: [{ text: "可见段落的正文" }] };
const bare = document.createElement("div");
fillBotBody(bare, "无文稿 01:23");
const unsupported = bare.querySelector('.ts[data-t="01:23"]');
assert.equal(unsupported?.dataset.audit, "miss");
unsupported.click();
await new Promise((resolve) => setTimeout(resolve, 50));
assert.deepEqual(calls, [], "timestamp without cues does not seek");

dom.window.close();
console.log(`PASS citation audit: ${fixtures.length} fixtures, miss clicks blocked, hidden nodes excluded`);
