// Forge 1.22.7 (Core 3.4.25 AF1): Library update dots are marks Forge writes once per tile, never a relational
// selector. The fake DOM below follows the TV's Library cell (tour 3.4.24, json/10-library-all-games.json):
// div[data-core-cover-cell] > div.WYgDg9NyCcMIVuMyZ_NBC > div._1R9r2OBCxAmtuUVrgBEUBw > input, img.
import test from "node:test";
import assert from "node:assert/strict";
import { createTileDots } from "../.test-build/tileDots.js";

class El {
  constructor(tag, attrs = {}) { this.tagName = tag.toUpperCase(); this.nodeType = 1; this.attrs = { ...attrs }; this.children = []; this.parentElement = null; }
  append(...kids) { for (const k of kids) { k.parentElement = this; this.children.push(k); } return this; }
  getAttribute(n) { return n in this.attrs ? this.attrs[n] : null; }
  setAttribute(n, v) { this.attrs[n] = String(v); writes.count++; }
  removeAttribute(n) { delete this.attrs[n]; writes.count++; }
  all() { return this.children.flatMap((c) => [c, ...c.all()]); }
  getElementsByTagName(t) { return this.all().filter((e) => e.tagName === t.toUpperCase()); }
  querySelectorAll(sel) { const a = /^\[([\w-]+)\]$/.exec(sel)[1]; return this.all().filter((e) => e.getAttribute(a) !== null); }
}
const writes = { count: 0 };
const url = (id) => `https://shared.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900.jpg`;
function tile(id) {
  const img = new El("img", { src: url(id) });
  const wrapper = new El("div", { class: "_1R9r2OBCxAmtuUVrgBEUBw" }).append(new El("input"), img);
  const capsule = new El("div", { class: "WYgDg9NyCcMIVuMyZ_NBC" }).append(wrapper);
  const cell = new El("div", { "data-core-cover-cell": "" }).append(capsule);
  return { cell, wrapper, img };
}
function setup(ids) {
  const body = new El("body");
  const tiles = ids.map(tile);
  body.append(...tiles.map((t) => t.cell));
  const doc = { body, getElementsByTagName: (t) => body.getElementsByTagName(t), querySelectorAll: (s) => body.querySelectorAll(s) };
  const obs = { callback: null, options: null, target: null, connected: false };
  const make = (cb) => ({ observe(target, options) { obs.callback = cb; obs.target = target; obs.options = options; obs.connected = true; }, disconnect() { obs.connected = false; } });
  return { body, tiles, doc, obs, dots: createTileDots(doc, make) };
}
const marked = (t) => t.wrapper.getAttribute("data-forge-update") === "1";

test("existing tiles: the art wrapper of a game with an update is marked, others are not", () => {
  const { tiles, dots, obs } = setup([1245620, 489830, 220]);
  dots.update([1245620, 220]);
  assert.deepEqual(tiles.map(marked), [true, false, true]);
  assert.equal(obs.connected, true);
  assert.deepEqual(obs.options, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] }, "only src, never class: focus moves are not observed");
});

test("a tile that mounts later (the grid scrolls new rows in) is marked from its own nodes: O(1) per tile", () => {
  const { body, dots, obs } = setup([1]);
  dots.update([77]);
  const before = dots.looked;
  const fresh = tile(77);
  body.append(fresh.cell);
  obs.callback([{ type: "childList", target: body, addedNodes: [fresh.cell] }]);
  assert.equal(marked(fresh), true);
  assert.equal(dots.looked - before, 1, "one image looked at for one new tile");
});

test("the same tile is looked at once per update-set generation; focus changes cost nothing", () => {
  const { tiles, dots, obs } = setup([5]);
  dots.update([5]);
  const looked = dots.looked, w = writes.count;
  // Re-added (a re-render moving the node) within the same generation: skipped.
  obs.callback([{ type: "childList", target: null, addedNodes: [tiles[0].cell] }]);
  assert.equal(dots.looked, looked);
  // A focus move only changes classes, which the observer is not asked for: no record, no work, no write.
  assert.equal(writes.count, w);
  // The same set again: nothing.
  dots.update([5]);
  assert.equal(dots.looked, looked);
});

test("an image whose src arrives later is marked when it does", () => {
  const { tiles, dots, obs } = setup([9]);
  tiles[0].img.attrs.src = "";
  dots.update([9]);
  assert.equal(marked(tiles[0]), false);
  tiles[0].img.attrs.src = url(9);
  obs.callback([{ type: "attributes", target: tiles[0].img, addedNodes: [] }]);
  assert.equal(marked(tiles[0]), true);
});

test("a new update set re-marks every tile once; an empty one clears the marks and stops observing", () => {
  const { tiles, dots, obs } = setup([1, 2]);
  dots.update([1]);
  assert.deepEqual(tiles.map(marked), [true, false]);
  dots.update([2]);
  assert.deepEqual(tiles.map(marked), [false, true]);
  dots.update([]);
  assert.deepEqual(tiles.map(marked), [false, false]);
  assert.equal(obs.connected, false);
  dots.update([1]);
  assert.equal(obs.connected, true);
  dots.stop();
  assert.deepEqual(tiles.map(marked), [false, false]);
  assert.equal(obs.connected, false);
});

test("the module reads no layout and no style", async () => {
  const { readFile } = await import("node:fs/promises");
  const src = await readFile(new URL("../src/tileDots.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /getBoundingClientRect|getComputedStyle|offset(Width|Height|Top|Left)|client(Width|Height)|requestAnimationFrame|setInterval/);
  assert.doesNotMatch(src, new RegExp(":" + "has\\("));
});

test("no relational selector in any Forge source (Core 3.4.25 AF1), comments included", async () => {
  const { readdirSync, readFileSync, statSync } = await import("node:fs");
  const { join } = await import("node:path");
  const root = new URL("../src/", import.meta.url).pathname;
  const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx|css)$/.test(n) ? [p] : []; });
  const files = walk(root);
  assert.ok(files.length > 20);
  const bad = files.filter((f) => new RegExp(":" + "has\\(").test(readFileSync(f, "utf8")));
  assert.deepEqual(bad, []);
});
