// Forge's Quick Access in Core's Option B look (Core 3.4.24 joint list P2 #15):
// rows straight on the starfield, no stacked grey button boxes.
import test from "node:test";
import assert from "node:assert/strict";
import { QAM_BOOST, QAM_LOOK, QAM_ROOT_CLASS, qamLookCss } from "../.test-build/qamLook.js";

const css = qamLookCss();
const rules = css.split("\n");
const scope = `html .forge-qam${QAM_BOOST}`;
const rule = (pred) => rules.find(pred) ?? "";

test("every rule is scoped to Forge's panel, boosted to outrank Core's Quick Access buttons", () => {
  assert.equal(QAM_ROOT_CLASS, "forge-qam");
  for (const r of rules) assert.ok(r.startsWith(scope + " "), r);
});

test("a button alone in its row is a flat row: transparent, from the left, a hairline under it", () => {
  const row = rule((r) => r.includes(":only-of-type {"));
  assert.match(row, /background-color: transparent !important/);
  assert.match(row, /background-image: none !important/);
  assert.match(row, /justify-content: flex-start !important/);
  assert.match(row, /text-align: left !important/);
  assert.match(row, new RegExp(`border-bottom: 1px solid ${QAM_LOOK.hairline.replace(/[()., ]/g, "\\$&")} !important`));
  assert.doesNotMatch(row, /#2A2F36|#1A1D21|#23282E/i, "no gunmetal box at rest");
});

test("a focused row takes Core's row form: the #4B545D plate and the crimson bar, the hairline hidden", () => {
  const focus = rule((r) => r.includes(":only-of-type:is(.gpfocus"));
  assert.match(focus, /background-color: #4B545D !important/);
  assert.match(focus, /#E0314A/);
  assert.match(focus, /border-bottom-color: transparent !important/);
});

test("a button beside others is compact: transparent, the short line on focus", () => {
  assert.match(rule((r) => r.includes(":not(:only-of-type) {")), /background-color: transparent !important/);
  const focus = rule((r) => r.includes(":not(:only-of-type):is(.gpfocus"));
  assert.match(focus, /background-color: #4B545D !important/);
  assert.match(focus, /calc\(50% - 12\.5px\)/, "a 28px line, centred");
});

test("the primary is gunmetal #23282E at rest and flat crimson with the white short line focused", () => {
  const rest = rule((r) => r.includes(".nexus-mods-primary-btn {"));
  assert.match(rest, /background-color: #23282E !important/);
  const focus = rule((r) => r.includes(".nexus-mods-primary-btn:is(.gpfocus"));
  assert.match(focus, /background-color: #E0314A !important/);
  assert.match(focus, /#FFFFFF/);
});

test("dropdowns, the Downloads progress fill and a running install keep their own look", () => {
  const row = rule((r) => r.includes(":only-of-type {"));
  for (const keep of ["nexus-dl-fill", "nexus-mods-busy-btn", "DialogDropDown", "nexus-mods-primary-btn"])
    assert.ok(row.includes(`:not(.${keep})`), keep);
});

test("no ring, glow or lift anywhere", () => {
  assert.doesNotMatch(css, /0 0 0 \dpx|translateY|scale\(/);
});

// ---- 1.22.7: why 1.22.6 never showed (tour 3.4.24, 93-qam-decky-forge) ----

// Selector specificity [ids, classes, types] per Selectors Level 4: :is/:not/:has take their most specific argument,
// :where counts nothing, pseudo-elements count as types.
function splitTop(list) {
  const out = []; let depth = 0, cur = "";
  for (const ch of list) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const max = (list) => list.reduce((m, x) => (x[0] - m[0] || x[1] - m[1] || x[2] - m[2]) > 0 ? x : m, [0, 0, 0]);
function specificity(sel) {
  let s = [0, 0, 0], i = 0;
  while (i < sel.length) {
    const ch = sel[i];
    if (ch === "#") { s = add(s, [1, 0, 0]); i++; while (i < sel.length && /[\w-]/.test(sel[i])) i++; }
    else if (ch === ".") { s = add(s, [0, 1, 0]); i++; while (i < sel.length && /[\w-]/.test(sel[i])) i++; }
    else if (ch === "[") { s = add(s, [0, 1, 0]); while (sel[i] !== "]") i++; i++; }
    else if (ch === ":") {
      const pe = sel[i + 1] === ":"; i += pe ? 2 : 1;
      let name = ""; while (i < sel.length && /[\w-]/.test(sel[i])) name += sel[i++];
      let arg = null;
      if (sel[i] === "(") { let depth = 1, j = i + 1; while (depth) { if (sel[j] === "(") depth++; if (sel[j] === ")") depth--; j++; } arg = sel.slice(i + 1, j - 1); i = j; }
      if (pe) s = add(s, [0, 0, 1]);
      else if (name === "where") {}
      else if (["is", "not", "has"].includes(name)) s = add(s, max(splitTop(arg).map(specificity)));
      else s = add(s, [0, 1, 0]);
    }
    else if (/[a-zA-Z]/.test(ch)) { s = add(s, [0, 0, 1]); while (i < sel.length && /[\w-]/.test(sel[i])) i++; }
    else i++;
  }
  return s;
}
const beats = (a, b) => (a[0] - b[0] || a[1] - b[1] || a[2] - b[2]) > 0;

// Core's Quick Access button rule as the TV's client resolved it (core-ui-snapshot-20261208-042510.json, target
// qamRowButton, quickaccess.Menu = _1gJzx0OgstpPqW34DFUKC6), in the strong form coreUiStyles.ts writes: html[data-core-ui]
// root, the class repeated, the :not(#core-ui-boost) id boost. Rest, the focused row, and the focused compact button.
const CORE_MENU = "._1gJzx0OgstpPqW34DFUKC6._1gJzx0OgstpPqW34DFUKC6:not(#core-ui-boost)";
const CORE_REST = `html[data-core-ui] ${CORE_MENU} .DialogButton:not([style*="background"])`;
const CORE_FOCUS = `${CORE_REST}:is(.gpfocus,:focus-visible,:focus)`;
const CORE_COMPACT = `${CORE_REST}:is(:not(:only-child),:has(> svg:only-child),[data-core-shape="compact"]):is(.gpfocus,:focus-visible,:focus)`;

test("the specificity helper reads Core's id boost (1.22.6's four classes lost to it)", () => {
  assert.deepEqual(specificity(CORE_REST), [1, 5, 1]);
  assert.ok(!beats(specificity(`html ${".forge-qam".repeat(4)} .DialogButton:not(.a):not(.b):not(.c):not(.d):only-of-type`), specificity(CORE_REST)));
});

test("every Forge rule outranks Core's Quick Access button rules, rest and focus alike", () => {
  for (const r of rules) {
    const selectors = splitTop(r.slice(0, r.indexOf("{")));
    for (const sel of selectors) {
      for (const core of [CORE_REST, CORE_FOCUS, CORE_COMPACT]) {
        assert.ok(beats(specificity(sel), specificity(core)), `${sel} vs ${core}`);
      }
    }
  }
});

test("the plate follows Steam's focus only, never a parked pointer", () => {
  assert.doesNotMatch(css, /:hover/);
});

test("no :has() in the panel's stylesheet (Core 3.4.25 AF1)", () => {
  assert.doesNotMatch(css, /:has\(/);
});

test("the Mods tab and card stylesheet holds no :has(): The Collector's slot is found by its extension id", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ModsLook.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /:has\(/);
  assert.match(source, /\.romm-ext-card\[data-extension-id="\$\{FORGE_CARD_ID\}"\]/);
});
