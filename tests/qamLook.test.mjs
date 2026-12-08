// Forge's Quick Access in Core's Option B look (Core 3.4.24 joint list P2 #15):
// rows straight on the starfield, no stacked grey button boxes.
import test from "node:test";
import assert from "node:assert/strict";
import { QAM_LOOK, QAM_ROOT_CLASS, qamLookCss } from "../.test-build/qamLook.js";

const css = qamLookCss();
const rules = css.split("\n");
const scope = `html ${".forge-qam".repeat(4)}`;
const rule = (pred) => rules.find(pred) ?? "";

test("every rule is scoped to Forge's panel, its root class repeated to outrank Core's Quick Access buttons", () => {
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
