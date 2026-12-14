// Core's plugin kit access (src/kitAccess.ts). Run via: pnpm run test:kit
import assert from "node:assert/strict";
import test from "node:test";

import { eternalKit, kitCss, kitOffers, kitToast, KIT_SENDER } from "../.test-build/kitAccess.js";

const Toggle = () => null;
const kit = (extra = {}) => ({ version: 1, has: (f) => ["row", "toggle", "section", "hint", "toast"].includes(f), components: { Toggle }, css: ".eternal-kit{}", toast: () => true, ...extra });

test("only version 1 with has() is the kit; anything else is no kit, never a throw", () => {
  const k = kit();
  assert.equal(eternalKit({ __eternalKit: k }), k);
  assert.equal(eternalKit({ __eternalKit: { ...k, version: 2 } }), null);
  assert.equal(eternalKit({ __eternalKit: { version: 1 } }), null);
  assert.equal(eternalKit({}), null);
  assert.equal(eternalKit(undefined), null);
  assert.equal(eternalKit({ get __eternalKit() { throw new Error("no"); } }), null);
});

test("a feature counts only with its component", () => {
  assert.equal(kitOffers(kit(), "toggle", "Toggle"), true);
  assert.equal(kitOffers(kit(), "row", "Row"), false, "has(row) but no Row component");
  assert.equal(kitOffers(kit(), "plate"), false);
  assert.equal(kitOffers(null, "toggle"), false);
  assert.equal(kitOffers(kit({ has: () => { throw new Error("no"); } }), "toggle"), false);
});

test("the kit's stylesheet is used only when it is safe for a <style>", () => {
  assert.equal(kitCss(kit()), ".eternal-kit{}");
  assert.equal(kitCss(kit({ css: "a:has(b){}" })), "");
  assert.equal(kitCss(kit({ css: '[class*="x"]{}' })), "");
  assert.equal(kitCss(kit({ css: "</style><script>" })), "");
  assert.equal(kitCss(kit({ css: 5 })), "");
  assert.equal(kitCss(null), "");
});

test("toasts go through Core's toaster as Forge; without the kit or on a throw they answer false", () => {
  const calls = [];
  const k = kit({ toast: (options, sender) => { calls.push([options, sender]); return true; } });
  assert.equal(kitToast("Body", "Title", k), true);
  assert.deepEqual(calls, [[{ title: "Title", body: "Body", kind: "core" }, KIT_SENDER]]);
  assert.equal(KIT_SENDER, "Forge");
  assert.equal(kitToast("Body", "Title", null), false);
  assert.equal(kitToast("Body", "Title", kit({ toast: () => { throw new Error("no"); } })), false);
});
