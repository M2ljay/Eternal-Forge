// Forge frontend rules: the game page Mods section, tile dots, the patch's
// failure budget and how B leaves pages opened from the game page.
// Run via: pnpm run test:forge (compiles src/forgeRules.ts and
// src/navRules.ts standalone, then executes this file)
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";

import {
  CARD_FACE,
  MODS_LOOK,
  MODS_TEXT,
  toneRole,
  plainError,
  PLAIN_ERROR_MAX,
  detailLines,
  lockLineActions,
  lockModalActions,
  lockSummary,
  FailureBudget,
  FORGE_BLACK,
  FORGE_CRIMSON,
  FORGE_GUNMETAL,
  FORGE_STEEL,
  GAME_PAGE_ROWS,
  OPTISCALER_REFUSED,
  optiscalerLine,
  PATCH_FAILURE_LIMIT,
  SAVE_BACKUP_HINT,
  appsWithUpdates,
  backupAge,
  backupFailToast,
  backupRowLabel,
  countLabel,
  dotCss,
  capsuleAppId,
  lockBody,
  lockHeadline,
  modSet,
  overrideLabel,
  offerBody,
  restoreConfirmBody,
  rowsToShow,
  saveBackupLine,
  sectionMode,
  skipWindowLabel,
  undoOutcome,
  LOAD_ORDER_APP_IDS,
  firstWarning,
  loadOrderSupported,
  masterlistLine,
  profileSwitchBlocked,
  profileSwitchSummary,
  sortOutcome,
  warningSummary,
  cardSummary,
  gamePagePlacement,
  placementShown,
  cardPress,
  updatesChip,
  activeLabel,
  MODS_TAB_ID,
  MODS_TAB_HEADING,
  KICKER_ENHANCEMENTS,
  KICKER_LIBRARY,
  KICKER_INSTALLED,
  TOOLS_ROW_TITLE,
  toolActions,
  BROWSE_MODS,
  OPEN_IN_FORGE,
  SET_UP,
  topActions,
  installedCountLine,
  modStateLine,
  mainTabSafe,
} from "../.test-build/forgeRules.js";
import { exitReturnsToGamePage } from "../.test-build/navRules.js";

const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
const readCode = (f) =>
  read(f)
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|[^:'"\\])\/\/[^\n]*/gm, "$1");

// ---- palette ---------------------------------------------------------------

test("forgeRules' palette copies match palette.ts (the one token module)", () => {
  const pal = read("palette.ts");
  const token = (name) => {
    const m = pal.match(new RegExp(`export const ${name} = "(#[0-9A-Fa-f]{6})";`));
    assert.ok(m, `palette.ts no longer defines ${name}`);
    return m[1].toUpperCase();
  };
  assert.equal(FORGE_BLACK.toUpperCase(), token("BLACK"));
  assert.equal(FORGE_CRIMSON.toUpperCase(), token("CRIMSON"));
  assert.equal(FORGE_GUNMETAL.toUpperCase(), token("GUNMETAL"));
  assert.equal(FORGE_STEEL.toUpperCase(), token("STEEL"));
});

test("no colour literal in src outside palette.ts and forgeRules' copies", () => {
  const dir = new URL("../src/", import.meta.url);
  const offenders = [];
  for (const f of readdirSync(dir)) {
    if (!/\.tsx?$/.test(f) || f === "palette.ts" || f === "forgeRules.ts") continue;
    const code = readCode(f);
    const hits = code.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/g);
    if (hits) offenders.push(`${f}: ${hits.join(", ")}`);
  }
  assert.deepEqual(offenders, [], "colours belong in palette.ts");
});

// ---- failure budget ---------------------------------------------------------

test("the patch switches itself off after the failure limit, and says so once", () => {
  const b = new FailureBudget();
  const exhausted = [];
  for (let i = 0; i < PATCH_FAILURE_LIMIT + 2; i++) exhausted.push(b.fail());
  assert.equal(exhausted.filter(Boolean).length, 1);
  assert.equal(exhausted.indexOf(true), PATCH_FAILURE_LIMIT - 1);
  assert.ok(b.disabled);
  assert.ok(!new FailureBudget().disabled);
});

// ---- section mode -------------------------------------------------------------

test("the section shows only where it has something to say", () => {
  const m = (o) => sectionMode({ managed: false, locked: false, experimental: false, enabledSetting: true, ...o });
  // Every game is offered setup (anygame.72), any-game mode on or off.
  assert.equal(m({}), "setup");
  assert.equal(m({ managed: true }), "mods");
  assert.equal(m({ managed: true, locked: true }), "locked");
  assert.equal(m({ experimental: true }), "setup");
  assert.equal(m({ experimental: true, locked: true }), "locked");
  // A locked game says so, set up or not: the refusal is shown, not hidden.
  assert.equal(m({ locked: true }), "locked");
  assert.equal(m({ managed: true, locked: true, enabledSetting: false }), "hidden");
});

test("the crash guard's mod set leaves out mods without a switch", () => {
  assert.deepEqual(
    modSet([
      { folder: "A", enabled: true },
      { folder: "B", enabled: false },
      { folder: "SKSE", enabled: true, togglable: false },
    ]),
    { A: true, B: false }
  );
});

test("the game page lists updates first, then mods that are on, and stops early", () => {
  const mods = Array.from({ length: 10 }, (_, i) => ({ folder: `m${i}`, enabled: i % 2 === 0 }));
  const rows = rowsToShow(mods, new Set(["m9"]));
  assert.equal(rows.length, GAME_PAGE_ROWS);
  assert.equal(rows[0].folder, "m9");
  assert.ok(rows.slice(1).every((r) => r.enabled));
  assert.equal(countLabel(mods), "5 of 10 on");
  assert.equal(countLabel([]), "No mods installed");
});

// ---- anti-cheat wording --------------------------------------------------------

test("the lock says what was found and that switching off still works", () => {
  const listed = { detected: true, locked: true, products: ["Easy Anti-Cheat"], source: "list", override_allowed: true, override_on: false };
  assert.match(lockHeadline(listed), /Easy Anti-Cheat/);
  assert.match(lockBody(listed), /known to run anti-cheat/);
  assert.match(lockBody(listed), /Switching mods off still works/);
  const folder = { ...listed, source: "folder", marker: "BattlEye" };
  assert.match(lockBody(folder), /BattlEye/);
});

test("the one-press bypass states the risk on the button itself", () => {
  const base = { detected: true, locked: true, products: ["Ricochet"], source: "list", override_allowed: true, override_on: false };
  assert.match(overrideLabel({ ...base, risk: "ban" }), /may get this account banned/);
  assert.match(overrideLabel({ ...base, risk: "offline" }), /offline only/);
  assert.doesNotMatch(overrideLabel({ ...base, risk: "offline" }), /banned/);
  assert.match(lockBody({ ...base, risk: "ban" }), /can get the account banned/);
});

// ---- restore offer --------------------------------------------------------------

test("the restore offer promises only switching, and names what changes", () => {
  const plan = { changes: [{ folder: "a", enabled: false }, { folder: "b", enabled: true }], missing: ["gone"], lkg_at: 0, vanilla: false };
  const body = offerBody(plan, { a: "Alpha" });
  assert.match(body, /switch off 1 \(Alpha\)/);
  assert.match(body, /switch back on 1/);
  assert.match(body, /1 mod was removed since and stays removed/);
  assert.match(body, /Nothing is deleted/);
  assert.match(offerBody({ changes: [], missing: [], lkg_at: 0, vanilla: true }), /every mod off/);
});

// ---- tile dots ---------------------------------------------------------------------

test("tile dots: one rule, crimson on black, only for games with updates", () => {
  assert.equal(dotCss([]), "");
  assert.equal(dotCss([-1, 0]), "");
  const css = dotCss([1245620, 1245620, -1, 0, 489830]);
  // 1.22.7 (Core 3.4.25 AF1): keyed off Forge's own mark, no relational selector, no URL list in the sheet.
  assert.ok(css.startsWith("div[data-forge-update]::after{"), css);
  assert.ok(!css.includes(":" + "has("));
  assert.ok(!css.includes("library_600x900"));
  assert.ok(css.includes(FORGE_CRIMSON) && css.includes(FORGE_BLACK));
  assert.ok(css.includes("pointer-events:none"), "a dot must never eat a click");
  assert.ok(!/glow|blur|box-shadow/i.test(css), "no glow or haze");
  assert.deepEqual(
    appsWithUpdates(
      [{ appId: 1, nexusDomain: "a" }, { appId: 2, nexusDomain: "b" }, { appId: 3, nexusDomain: "c" }],
      { a: { count: 2 }, b: { count: 0 } }
    ),
    [1]
  );
});

test("tile dots: the app id comes from the capsule image's URL only", () => {
  assert.equal(capsuleAppId("https://shared.steamstatic.com/store_item_assets/steam/apps/1245620/library_600x900.jpg"), 1245620);
  assert.equal(capsuleAppId("/assets/489830/library_capsule.jpg?t=1"), 489830);
  assert.equal(capsuleAppId("https://steamloopback.host/customimages/3000000001p.png?v=2"), 3000000001);
  assert.equal(capsuleAppId("/assets/1245620/header.jpg"), undefined);
  assert.equal(capsuleAppId(""), undefined);
  assert.equal(capsuleAppId(null), undefined);
});

// ---- navigation ------------------------------------------------------------------------

test("pages opened from the game page go back to it, not to the QAM", () => {
  assert.equal(exitReturnsToGamePage(true), true);
  assert.equal(exitReturnsToGamePage(false), false);
  const tabs = readCode("Tabs.tsx");
  assert.match(tabs, /export function pushFromGamePage/);
  assert.match(tabs, /if \(exitReturnsToGamePage\(fromGamePage\)\)[\s\S]{0,200}NavigateBack\(\)[\s\S]{0,40}return;/);
  // A QAM entry point resets the stack, which must also clear the origin.
  assert.match(tabs, /export function resetTabStack\(\): void \{[\s\S]{0,80}fromGamePage = false/);
  const section = readCode("GameModsSection.tsx");
  assert.ok(!/pushOurPage\(/.test(section), "the section must use pushFromGamePage");
});

// ---- fail-safe patching (source checks: these files need the Steam client) -----

test("the game page patch fails safe and unpatches", () => {
  const src = readCode("gamePagePatch.tsx");
  assert.match(src, /routerHook\.addPatch\(ROUTE/);
  assert.match(src, /routerHook\.removePatch\(ROUTE, patch\)/);
  assert.match(src, /getDerivedStateFromError/);
  assert.match(src, /<ForgeBoundary key=\{CARD_KEY\}>/);
  assert.match(src, /<ForgeBoundary key=\{TAB_KEY\}>/);
  assert.match(src, /if \(at < 0\) return ret;/, "no overview panel: insert nothing");
  assert.match(src, /c\?\.key === SCOUT_KEY/, "never inserted twice");
  assert.ok((src.match(/catch \(e\)/g) || []).length >= 4, "every step is guarded");
  assert.match(src, /budget\.disabled/);
  const index = readCode("index.tsx");
  const dismount = index.slice(index.indexOf("onDismount()"));
  assert.match(dismount, /unregisterGamePagePatch\(\)/);
  assert.match(dismount, /stopForge\(\)/);
});

test("the section never takes focus from Play", () => {
  const src = readCode("GameModsSection.tsx");
  assert.ok(!/autoFocus/.test(src));
  assert.ok(!/\.focus\(\)/.test(src));
});

test("mods are switched through install.ts, and the bypass is one press in the lock's Why? modal", () => {
  const src = readCode("GameModsSection.tsx");
  assert.match(src, /import \{ toggleMod \} from "\.\/install"/);
  // The override lives in LockWhyModal and nowhere else on the game page.
  const start = src.indexOf("function LockWhyModal(");
  const end = src.indexOf("\nasync function applyChanges", start);
  assert.ok(start > 0 && end > start, "LockWhyModal is where the override lives");
  const modal = src.slice(start, end);
  const outside = src.slice(0, start) + src.slice(end);
  assert.match(modal, /allowModsAnyway\(appId\)/);
  assert.match(modal, /\{overrideLabel\(ac\)\}/, "the risk is on the button");
  assert.match(modal, /lockModalActions\(ac\)/);
  assert.ok(!/ConfirmModal/.test(modal), "one press inside the modal, no second dialog");
  assert.ok(!/allowModsAnyway/.test(outside.replace(/import \{ allowModsAnyway,/, "import {")), "no override outside the modal");
  assert.ok(!/overrideLabel\(/.test(outside), "the override's label appears only in the modal");
  assert.match(src, /Lock mods again/);
  const qam = readCode("ForgeLock.tsx");
  assert.match(qam, /\{overrideLabel\(v\)\}/);
  assert.match(qam, /Lock mods again/);
  assert.ok(!/showModal|ConfirmModal/.test(qam));
  assert.match(readCode("index.tsx"), /<ForgeLockSection game=\{ctx\.game\} \/>/);
});

// The Mods tab's and card's stylesheet, shared by Steam and ROM pages.
// 1.22.5: three blocks (the base, the card's, the tab's rows), one stylesheet.
const modsCss = () => {
  const src = read("ModsLook.tsx");
  return ["export const MODS_CSS = `", "const CARD_CSS = `", "const TAB_CSS = `"]
    .map((start) => {
      const at = src.indexOf(start);
      assert.ok(at >= 0, start);
      return src.slice(at, src.indexOf("`;", at));
    })
    .join("\n");
};

test("focus styles use the palette and never glow", () => {
  const css = modsCss();
  assert.match(css, /box-shadow: none !important/);
  assert.ok(!/rgba\([^)]*\)\s*0 0|0 0 \d+px/.test(css), "no glow");
  assert.match(css, /\$\{CRIMSON\}/);
});

test("tile dots go through one style element that is removed on unload", () => {
  const src = readCode("forge.ts");
  assert.match(src, /getElementById\(DOT_STYLE_ID\)/);
  assert.match(src, /return \(\) => \{[\s\S]*writeStyle\(""\);[\s\S]*\};/);
});

// ---- undo after a restore -------------------------------------------------

test("undo clears its record only when every change went back", () => {
  const ok = undoOutcome([]);
  assert.equal(ok.clearRecord, true);
  assert.equal(ok.title, "Mods put back as they were");
  const partial = undoOutcome(["ModA: Mods are locked for this game"]);
  assert.equal(partial.clearRecord, false);
  assert.match(partial.title, /1 mod not restored/);
  assert.match(partial.body, /ModA: Mods are locked/);
  assert.match(partial.body, /try again/);
  const many = undoOutcome(["a: x", "b: x", "c: x", "d: x", "e: x"]);
  assert.equal(many.clearRecord, false);
  assert.match(many.title, /5 mods not restored/);
  assert.match(many.body, /\(\+2 more\)/);
});

test("the game page calls forgeGuardUndone only through undoOutcome's verdict", () => {
  const code = readCode("GameModsSection.tsx");
  const calls = code.match(/forgeGuardUndone\(/g) ?? [];
  assert.equal(calls.length, 1);
  assert.match(code, /if \(outcome\.clearRecord\) await forgeGuardUndone\(appId\)/);
});

// ---- save backups (Ludusavi) --------------------------------------------------

test("save line: silent without Ludusavi, then last backup and a failure note", () => {
  const now = 1_000_000;
  assert.equal(saveBackupLine(false, undefined, now), null);
  assert.deepEqual(saveBackupLine(true, undefined, now), { text: "No save backup yet", failed: "" });
  const ok = { last_backup_at: now - 12 * 60, last_at: now - 12 * 60, last_ok: true, last_error: "" };
  assert.deepEqual(saveBackupLine(true, ok, now), { text: "Last save backup: 12 min ago", failed: "" });
  const failedLater = { last_backup_at: now - 3 * 3600, last_at: now - 60, last_ok: false, last_error: "x" };
  assert.deepEqual(saveBackupLine(true, failedLater, now), {
    text: "Last save backup: 3 h ago",
    failed: "Save backup failed",
  });
});

test("backup ages", () => {
  assert.equal(backupAge(100, 120), "just now");
  assert.equal(backupAge(0, 86400 + 5), "yesterday");
  assert.equal(backupAge(0, 5 * 86400), "5 days ago");
  assert.equal(backupAge(200, 100), "just now");
});

test("restore list rows carry date, age, comment and lock", () => {
  const now = Date.UTC(2026, 10, 26, 12) / 1000;
  const row = backupRowLabel({ at: now - 2 * 86400, comment: "before DLC", locked: true }, now);
  assert.match(row, /2026, \d\d:\d\d \(2 days ago\) - before DLC - kept$/);
  assert.equal(backupRowLabel({ at: 0, when: "sometime" }, now), "sometime");
});

test("restore confirmation says a fresh backup comes first", () => {
  const body = restoreConfirmBody("Hades", "1 Nov 2026, 10:00");
  assert.match(body, /first backs up Hades's current saves/);
  assert.match(body, /nothing is restored/);
});

test("a failed backup is a small note, never a stop", () => {
  assert.deepEqual(backupFailToast("Ludusavi took longer than 60 seconds, so the backup was stopped."), {
    title: "Save backup failed",
    body: "Ludusavi took longer than 60 seconds, so the backup was stopped. The mod change went ahead.",
  });
  assert.equal(backupFailToast("").body, "The mod change went ahead.");
  assert.equal(SAVE_BACKUP_HINT, "Install Ludusavi to back up saves before mod changes");
  assert.equal(skipWindowLabel(0), "Back up before every mod change");
  assert.equal(skipWindowLabel(30), "At most one backup per game every 30 min");
});

// ---- OptiScaler entry ---------------------------------------------------------

test("optiscaler: a refused game shows the crimson line whatever is installed", () => {
  const off = { installed: false };
  assert.deepEqual(optiscalerLine({ allowed: false, installed: off }), {
    tone: "refused",
    text: "Not allowed: anti-cheat (DLL injection)",
  });
  assert.equal(OPTISCALER_REFUSED, "Not allowed: anti-cheat (DLL injection)");
  const inst = { installed: true, upscaler_label: "FSR 4", proxy: "dxgi.dll", version: "v0.9.5" };
  assert.equal(optiscalerLine({ allowed: false, installed: inst }).tone, "refused");
});

test("optiscaler: installed, update and suspect lines", () => {
  const inst = { installed: true, upscaler_label: "FSR 4", proxy: "dxgi.dll", version: "v0.9.5" };
  assert.deepEqual(optiscalerLine({ allowed: true, installed: inst }), {
    tone: "installed",
    text: "FSR 4 - v0.9.5",
  });
  assert.ok(mainTabSafe(optiscalerLine({ allowed: true, installed: inst }).text), "1.22.4 (W19): no file name on the tab");
  assert.match(optiscalerLine({ allowed: true, installed: inst, update_available: true, latest: "v0.9.6" }).text, /update: v0\.9\.6/);
  const crashed = optiscalerLine({ allowed: true, installed: { ...inst, suspect: { kind: "crash" } } });
  assert.equal(crashed.tone, "suspect");
  assert.match(crashed.text, /crashed/);
  assert.equal(optiscalerLine({ allowed: true, installed: { installed: false } }).tone, "off");
});

// ---- Load order (LOOT rules) and profiles --------------------------------------

test("load order: only the four supported Bethesda games", () => {
  assert.deepEqual(LOAD_ORDER_APP_IDS, [489830, 377160, 1716740, 2623190]);
  assert.equal(loadOrderSupported(489830), true);
  assert.equal(loadOrderSupported(0, "starfield"), true);
  assert.equal(loadOrderSupported(22330, "oblivion"), false);
  assert.equal(loadOrderSupported(22380, "newvegas"), false);
});

test("load order: errors come before warnings, and the summary says which", () => {
  const ws = [
    { plugin: "A.esp", level: "warn", text: "Dirty." },
    { plugin: "A.esp", level: "error", text: "Needs B.esm, which is not installed." },
  ];
  assert.equal(firstWarning(ws).level, "error");
  assert.equal(firstWarning([]), undefined);
  assert.deepEqual(warningSummary({ error: 0, warn: 0 }), { tone: "ok", text: "No problems found" });
  assert.deepEqual(warningSummary({ error: 1, warn: 2 }), { tone: "error", text: "1 problem, 2 warnings" });
  assert.deepEqual(warningSummary({ error: 0, warn: 1 }), { tone: "warn", text: "1 warning" });
});

test("load order: the masterlist line says where the rules come from, offline too", () => {
  const now = 1_000_000;
  assert.match(masterlistLine(undefined, now), /not downloaded yet/);
  assert.match(masterlistLine({ available: false, fetched_at: 0, error: "OSError" }, now), /offline/);
  assert.equal(masterlistLine({ available: true, fetched_at: now - 7200, error: "" }, now), "LOOT masterlist, updated 2 h ago");
  assert.match(masterlistLine({ available: true, fetched_at: now - 90000, error: "offline" }, now), /using the saved copy/);
});

test("load order: sort toasts for a move, nothing to do, and a cycle", () => {
  assert.deepEqual(sortOutcome({ ok: true, moved: 3, masterlist_used: true }), {
    title: "Sorted: 3 plugins moved",
    body: "By LOOT's rules. Undo is on the Load order page.",
  });
  assert.equal(sortOutcome({ ok: true, moved: 0, masterlist_used: false }).title, "Already in order");
  const c = sortOutcome({ ok: false, cycle: ["A.esp", "B.esp", "A.esp"], error: "These plugins ..." });
  assert.equal(c.title, "Not sorted: rules go in a circle");
});

test("profiles: refused while the game runs, summary names what happened", () => {
  assert.match(profileSwitchBlocked(489830, 489830), /Close the game first/);
  assert.equal(profileSwitchBlocked(undefined, 489830), "");
  assert.equal(profileSwitchBlocked(377160, 489830), "");
  const plan = { changes: [{ folder: "A", enabled: true }, { folder: "B", enabled: false }], missing: ["Gone"], new_off: [] };
  assert.deepEqual(profileSwitchSummary("Vanilla+", plan, [], true), {
    title: "Profile: Vanilla+",
    body: "1 mod on, 1 off. Not installed any more: Gone.",
  });
  const bad = profileSwitchSummary("Full modlist", plan, ["A: locked"], false);
  assert.equal(bad.title, "Profile Full modlist, with problems");
  assert.match(bad.body, /The load order was not written/);
});

// ---- compact game page card ------------------------------------------------------

const verdict = (o = {}) => ({ detected: false, locked: false, products: [], override_on: false, override_allowed: false, ...o });
const card = (o = {}) => ({
  mode: "mods",
  managed: true,
  anticheat: verdict(),
  mods: [],
  updates: 0,
  offer: false,
  undo: false,
  savesFound: false,
  lastBackupAt: 0,
  ...o,
});
const cod = card({
  mode: "locked",
  managed: false,
  mods: [],
  anticheat: verdict({ detected: true, locked: true, products: ["Ricochet"], override_allowed: true }),
  savesFound: true,
});
const NOW = 1_800_000_000;
const mods = (on, off) => [
  ...Array.from({ length: on }, (_, i) => ({ folder: `on${i}`, enabled: true })),
  ...Array.from({ length: off }, (_, i) => ({ folder: `off${i}`, enabled: false })),
];

test("Core's three text sizes, measured on Steam's game page", () => {
  // Steam's labels (tab titles, LAST PLAYED) 12px/700 uppercase, its values
  // 16px, its section heading 18px (TV snapshot, 1348 px viewport).
  assert.deepEqual(MODS_TEXT, { label: 12, value: 16, heading: 18 });
  assert.ok(MODS_TEXT.heading >= 18 && MODS_TEXT.heading <= 26);
  // The card is Core's card style (Core's How long to beat card).
  assert.equal(CARD_FACE.label, 13);
  assert.equal(CARD_FACE.value, 30);
  assert.equal(CARD_FACE.note, MODS_TEXT.value);
  const css = modsCss();
  assert.match(css, /font-size: \$\{MODS_TEXT\.label\}px; font-weight: 700; letter-spacing: \$\{L\.labelTrackingPx\}px; text-transform: uppercase;/);
  assert.match(css, /\.\$\{HEADING\} \{ font-size: \$\{MODS_TEXT\.heading\}px;/);
  assert.equal(MODS_LOOK.labelTrackingPx, 0.5);
  // No other font size anywhere on the tab or card.
  for (const f of ["ModsLook.tsx"]) {
    const sizes = (readCode(f).match(/font-size: [^;]+;|fontSize: [^,}]+/g) || []).filter((x) => !/MODS_TEXT|C\.(label|value|note)/.test(x));
    assert.deepEqual(sizes, [], `${f}: ${sizes.join(" ")}`);
  }
});

test("one layout on both pages: Steam's tab and card and the ROM page's use ModsLook", () => {
  const steam = readCode("GameModsSection.tsx");
  const rom = readCode("RomMods.tsx");
  for (const [name, src] of [["GameModsSection", steam], ["RomMods", rom]]) {
    assert.match(src, /from "\.\/ModsLook"/, `${name} uses the shared look`);
    assert.match(src, /<ModsRoot className="forge-tabpane">/, `${name}'s tab root`);
    // 1.22.4 (Core 3.4.19, W19 parity spec): no panes on the tab; one heading
    // on the page, then grey-caps kickers over the rows.
    assert.ok(!/<Pane\b/.test(src), `${name}'s tab has no boxes`);
    assert.match(src, /<ModsHeader\s/, `${name}'s tab opens with the heading`);
    assert.match(src, /kicker=\{KICKER_ENHANCEMENTS\}/, `${name}: ENHANCEMENTS`);
    assert.match(src, /kicker=\{KICKER_LIBRARY\}/, `${name}: LIBRARY`);
    assert.match(src, /<ModsCardButton /, `${name}'s card`);
    assert.match(src, /<CardFace/, `${name}'s card face`);
    assert.ok(!/\bAMBER\b|\bGREEN\b/.test(src), `${name}: status colours come from ROLE_COLOR`);
    assert.ok(!/borderRadius: "(2|3|4|6)px"|border-radius: (2|3|4|6)px/.test(src), `${name}: square`);
  }
  // The ROM tab draws no Decky default buttons and no crimson heading bars.
  assert.ok(!/DialogButton/.test(rom), "every ROM button is ModsLook's Btn");
  assert.ok(!/function Heading|width: "3px"/.test(rom), "no hand-made headings or bars");
});

test("W19 parity: the tab's heading and kickers, console rows on the ROM page, plumbing behind Details", () => {
  assert.equal(MODS_TAB_HEADING, "Mods & Enhancements");
  assert.equal(KICKER_ENHANCEMENTS, "Enhancements");
  assert.equal(KICKER_LIBRARY, "Library");
  const look = read("ModsLook.tsx");
  assert.match(look, /\{MODS_TAB_HEADING\}/, "ModsHeader shows the one heading");
  const css = modsCss();
  assert.match(css, /\.\$\{KICKER\} \{ font-size: \$\{MODS_TEXT\.label\}px; font-weight: 700;[^\n]*text-transform: uppercase; color: \$\{STEEL_MUTED\};/);
  // Wide rows (a link row and, 1.22.5, a mod's toggle row): nothing at rest,
  // the grey plate and the bar in a gutter on focus.
  assert.match(css, /\.\$\{ROW\}\.\$\{NAVROW\}, \.\$\{ROW\}\.\$\{TOGGLEROW\} \{[\s\S]*padding: 0 \$\{L\.buttonPadXPx\}px 0 \$\{ROW_GUTTER_PX\}px !important;[\s\S]*background: transparent !important;/);
  assert.match(css, /\$\{FOCUS\(`\.\$\{ROW\}\.\$\{NAVROW\}`\)\}, \$\{FOCUS\(`\.\$\{ROW\}\.\$\{TOGGLEROW\}`\)\} \{ \$\{FOCUS_ROW\}; \}/);
  assert.match(look, /ROW_GUTTER_PX = F\.row\.insetPx \+ F\.row\.barWidthPx \+ 12;/);
  // Compact buttons: the 28 x 3 line, centred, inside the button.
  assert.match(look, /const FOCUS_UNDER = focusCss\("under", F, \{ lineWidthPx: COMPACT_LINE_PX \}\);/);
  assert.match(read("coreFocus.ts"), /export const COMPACT_LINE_PX = 28;/);
  assert.match(read("coreFocus.ts"), /under: \{ heightPx: 3,/);
  // The ROM tab's rows, and what it no longer shows.
  const rom = readCode("RomMods.tsx");
  const at = rom.indexOf('<ModsRoot className="forge-tabpane">');
  const tab = rom.slice(at, rom.indexOf("</ModsRoot>", at));
  assert.match(tab, /<NavRow title="HD Texture Packs" hint="Browse…"/);
  assert.match(tab, /<NavRow title="Cheats & Patches" hint="Browse…"/);
  // 1.22.5 (AC4): Browse mods is the top block's one primary action.
  assert.match(tab, /<Btn primary disabled=\{!canMods \|\| busy\} onClick=\{browseCommunity\}>\s*\{BROWSE_MODS\}/);
  assert.ok(!/Browse Community Mods/.test(tab), "no second Browse row");
  assert.match(tab, /<NavRow title="Details"/);
  for (const bad of [/Forge/, /PCSX2/, /RomM\b/, /Open folder/, /\.pnach/, /No mods installed/, /can't be read/, /<StatusText/, /Not offered/]) {
    assert.ok(!bad.test(tab), `the ROM tab shows ${bad}`);
  }
  assert.match(rom, /if \(setting\.state !== "off"\) return null;/, "an unreadable setting is in Details");
  assert.match(rom, /items\.push\(\{ label: `Not offered: \$\{o\.label\}`, text: o\.reason \}\)/, "Not offered reasons in Details, in full");
  assert.match(rom, /label: groups\.mods\.length === 1 \? "Open folder"/, "Open folder is a Details action");
  assert.match(rom, /"No mods installed by Forge yet\."/, "kept, in Details");
  // The Steam tab has no Details of its own: nothing on it is plumbing.
  const steam = readCode("GameModsSection.tsx");
  const sat = steam.indexOf('<ModsRoot className="forge-tabpane">');
  const stab = steam.slice(sat, steam.indexOf("</ModsRoot>", sat));
  assert.ok(!/Forge|PCSX2|RomM\b/.test(stab));
  // Words the tab never shows.
  for (const ok of ["Ready", "HD Texture Packs", "Load Texture Replacements is off", "3 mods · 2 patches"]) assert.ok(mainTabSafe(ok), ok);
  for (const bad of ["Ready · PCSX2", "No mods installed by Forge yet.", "Cheats and patches (.pnach)", "as dxgi.dll", "C:\\Emulation\\saves", "Synced with RomM"]) {
    assert.ok(!mainTabSafe(bad), bad);
  }
});

test("Core's corner rule: panes and the card on the float radius, buttons on the control radius, focus Core's standard", () => {
  const css = modsCss();
  const rule = (sel) => {
    const at = css.indexOf(sel);
    assert.ok(at >= 0, sel);
    return css.slice(at, css.indexOf("}\n", at));
  };
  assert.match(rule(".${MODS_ROOT} .${PANE}, .${MODS_ROOT} .${PANE}.gpfocuswithin {"), /background: \$\{GUNMETAL\} !important; border-radius: \$\{FLOAT\} !important;/,
    "gunmetal even while something inside has focus (TV: Steam's light-blue focus-within band)");
  assert.match(css, /\.Panel\.gpfocuswithin:not\(\.\$\{PANE\}\):not\(\.\$\{BTN\}\):not\(\.\$\{ROW\}\) \{ background: transparent !important; \}/);
  assert.match(rule(".${BTN}, .${ROW} {"), /border-radius: \$\{CONTROL\} !important;/);
  // 1.22.5: buttons rest in Core's Play gunmetal (#23282E), the primary too
  // (crimson only while focused); rows are transparent (Option B).
  assert.match(rule(".${BTN} {\n"), /background: \$\{GUNMETAL_CONTROL\} !important;/);
  assert.match(css, /\.\$\{ROW\} \{ background: transparent !important; \}/);
  assert.match(css, /\.\$\{BTN\}\.forge-primary \{ background: \$\{GUNMETAL_CONTROL\} !important; color: \$\{WHITE\} !important;/);
  assert.match(rule(".${CARD} {\n"), /border-radius: \$\{FLOAT\} !important;/);
  assert.match(read("ModsLook.tsx"), /const FLOAT = "var\(--core-radius-float, 8px\)";/);
  assert.match(read("ModsLook.tsx"), /const CONTROL = "var\(--core-r-control, 9px\)";/);
  assert.match(read("ModsLook.tsx"), /const SMALL = "var\(--core-r-small, 4px\)";/);
  assert.ok(!/border-radius: 0/.test(css), "nothing square (1.22.2: Core's corner rule)");
  // 1.22.3 (Core 3.4.10's one focus standard): buttons the line underneath,
  // rows and the card the bar on the left, the primary button a white line; no
  // lift, and no inset shadow (it bent into a crescent on rounded buttons).
  assert.match(css, /\$\{FOCUS\(`\.\$\{BTN\}`\)\} \{ \$\{FOCUS_UNDER\}; \}/);
  assert.match(css, /\$\{FOCUS\(`\.\$\{ROW\}`\)\} \{ \$\{FOCUS_ROW\}; \}/);
  assert.match(css, /\$\{FOCUS\(`\.\$\{BTN\}\.forge-primary`\)\} \{ \$\{FOCUS_PRIMARY\}; \}/);
  assert.match(css, /\$\{FOCUS\(`\.\$\{CARD\}`\)\} \{ \$\{FOCUS_ROW\}; \}/);
  assert.ok(!/box-shadow: inset|translateY/.test(css), "no inset-shadow bar and no lift");
  const look = read("ModsLook.tsx");
  assert.match(look, /const FOCUS_ROW = focusCss\("row", F\);/);
  assert.match(look, /const FOCUS_UNDER = focusCss\("under", F, \{ lineWidthPx: COMPACT_LINE_PX \}\);/);
  assert.match(look, /const FOCUS_PRIMARY = primaryFocusCss\(F\.bar, F, COMPACT_LINE_PX\);/, "flat Core crimson (#E0314A) on focus");
  assert.match(look, /const F = currentFocusStyle\(\);/, "Core's published values when it publishes them");
  assert.ok(!/::after|::before/.test(css), "no pseudo-element edges (Core UI removes them on focus)");
  assert.ok(!/outline: \d/.test(css), "no outline ring");
  // In The Collector's slot the card covers the slot's padding, so focus fills it.
  // 1.22.2 (Core 3.4.9 tour 24): The Collector's generic button rule and Steam's zero margin are outranked, so the card
  // in the slot is the slot (gunmetal, the slot's corner, edge to edge).
  const slot = rule(".romm-core-page .romm-ext-card > button.${CARD}.${CARD}.DialogButton,");
  assert.match(slot, /margin: -\$\{C\.slotInsetPx\}px !important;/);
  assert.match(slot, /background: \$\{GUNMETAL\} !important;/);
  assert.match(slot, /border-radius: inherit !important;/);
  assert.equal(CARD_FACE.slotInsetPx, 4);
});

test("status colours: crimson for attention, Core's green for success, warnings grey, never amber", () => {
  assert.equal(toneRole("warn"), "warning", "updates waiting, a setting off: grey");
  assert.equal(toneRole("error"), "attention");
  assert.equal(toneRole("amber"), "warning", "no amber on the game page");
  assert.equal(toneRole("crimson"), "attention");
  assert.equal(toneRole("ok"), "success");
  assert.equal(toneRole("steel"), "neutral");
  assert.equal(toneRole("hint"), "hint");
  const look = read("ModsLook.tsx");
  assert.match(look, /attention: CRIMSON_TEXT,\s*success: GREEN,\s*warning: STEEL_MUTED,\s*neutral: STEEL,\s*hint: STEEL_MUTED,/);
  assert.ok(!/\bAMBER\b/.test(readCode("ModsLook.tsx")));
  assert.match(look, /forge-chip-attention \{ background: \$\{CRIMSON\}; color: \$\{WHITE\}; \}/, "the updates chip is crimson");
  assert.match(look, /<Chip text=\{text\} role="attention" \/>/);
});

test("X on the Steam card: Steam's Mods tab, Set up for a game that is not set up, else the tab in a modal", () => {
  assert.equal(cardPress({ mode: "mods", steamTab: true }), "tab");
  assert.equal(cardPress({ mode: "locked", steamTab: true }), "tab", "a locked game's tab shows the lock and Why?");
  assert.equal(cardPress({ mode: "mods", steamTab: false }), "modal", "never grows in place among Steam's cards");
  assert.equal(cardPress({ mode: "setup", steamTab: true }), "setup");
  assert.equal(cardPress({ mode: "setup", steamTab: false }), "setup");
  const src = readCode("GameModsSection.tsx");
  assert.match(src, /<ModsCardButton onOpen=\{openTab\}/, "X opens the Mods tab");
  assert.match(read("ModsLook.tsx"), /onClick=\{onOpen\} onSecondaryButton=\{onOpen\}/);
  assert.match(src, /if \(press === "setup"\) return openSetup\(\);/);
  assert.match(src, /<ModsCard appId=\{appId\} view="tab" \/>/, "the modal is a live copy of the tab");
  assert.ok(!/view: "row"|ROW_HEIGHT|compactButtons|rowPress/.test(src), "the old row is gone");
});

test("expanded: details are one line each, OptiScaler and Load order live there", () => {
  assert.deepEqual(detailLines(cod), ["lock", "saves", "upscaling", "loadorder"]);
  assert.deepEqual(detailLines(card({ mods: mods(1, 0), savesFound: true })), ["mods", "saves", "upscaling", "loadorder"]);
  assert.deepEqual(
    detailLines(card({ offer: true, undo: true, anticheat: verdict({ detected: true, override_on: true }) })),
    ["override", "offer", "undo", "mods", "upscaling", "loadorder"]
  );
  assert.deepEqual(detailLines(card({ mode: "setup", managed: false })), ["upscaling", "loadorder", "setup"]);
  assert.equal(lockSummary({ products: ["Ricochet"] }), "Ricochet: installing or switching mods on is off");
  // No paragraph on the page: every text span is one line with an ellipsis.
  const src = read("GameModsSection.tsx");
  assert.match(modsCss(), /\.\$\{TEXT\} \{ white-space: nowrap; overflow: hidden; text-overflow: ellipsis;/);
  assert.ok(!/flexWrap: "wrap"/.test(src), "rows never wrap");
  assert.ok(!/lockBody\(ac\)/.test(src.slice(0, src.indexOf("function LockWhyModal("))), "the long lock text is only in the modal");
});

test("the anti-cheat override is reachable only through the Why? modal", () => {
  const every = [
    cod,
    { ...cod, managed: true, mods: mods(2, 0), lastBackupAt: NOW },
    card({ anticheat: verdict({ detected: true, override_on: true, override_allowed: true }), offer: true, undo: true }),
  ];
  for (const c of every) {
    assert.ok(!detailLines(c).includes("allow-anyway"));
  }
  for (const o of [
    { locked: true, managed: true, enabledCount: 3, overrideOn: false },
    { locked: false, managed: true, enabledCount: 0, overrideOn: true },
  ]) {
    assert.ok(!lockLineActions(o).includes("allow-anyway"));
    assert.ok(lockLineActions(o).includes("why"), "the lock line leads to the modal");
  }
  assert.deepEqual(lockModalActions({ locked: true, override_allowed: true, override_on: false }), ["allow-anyway"]);
  assert.deepEqual(lockModalActions({ locked: true, override_allowed: false, override_on: false }), []);
  assert.deepEqual(lockModalActions({ locked: false, override_allowed: true, override_on: true }), ["lock-again"]);
});


// ---- The Overview card and the placement order (anygame.72) -------------------

const AC_OFF = { products: [], override_on: false, detected: false };

test("placement: tab in Steam's tab row, card among its section cards; nothing at all without either", () => {
  const p = (o) => gamePagePlacement({ overviewFound: true, tabContainer: false, sectionCards: false, scoutDone: false, ...o });
  assert.deepEqual(p({ tabContainer: true, sectionCards: true }), { tab: true, card: "sections" });
  assert.deepEqual(p({ tabContainer: false, sectionCards: true }), { tab: false, card: "sections" });
  // Tabbed page but no section list: the card waits for the scout, then ends the first tab.
  assert.deepEqual(p({ tabContainer: true }), { tab: true, card: "none" });
  assert.deepEqual(p({ tabContainer: true, scoutDone: true }), { tab: true, card: "first-tab" });
  // Neither anchor: nothing, ever (no row above Play, nothing on screen one).
  for (const scoutDone of [false, true]) {
    const none = p({ scoutDone });
    assert.deepEqual(none, { tab: false, card: "none" });
    assert.equal(placementShown(none), false);
  }
  assert.deepEqual(gamePagePlacement({ overviewFound: false, tabContainer: true, sectionCards: true, scoutDone: true }), { tab: false, card: "none" });
  assert.equal(placementShown(p({ tabContainer: true })), true);
  assert.equal(MODS_TAB_ID, "forge-mods");
});

test("the card is Core's card style, the same face on Steam and ROM pages", () => {
  const css = modsCss();
  const at = css.indexOf(".${CARD} {\n");
  const card = css.slice(at, css.indexOf("}\n", at));
  assert.match(card, /background: \$\{GUNMETAL\} !important;/);
  assert.match(card, /color: \$\{STEEL\} !important;/);
  assert.match(card, /box-shadow: none !important;/);
  assert.match(card, /padding: \$\{C\.padYPx\}px \$\{C\.padXPx\}px !important;/);
  assert.match(card, /width: min\(\$\{C\.maxWidthPx\}px, 100%\) !important;/, "as wide as Core's How long to beat card");
  assert.ok(!/0 0 \d+px|blur\(/.test(card), "no glow");
  assert.match(css, /forge-card-label \{ font-size: \$\{C\.label\}px; font-weight: 600; letter-spacing: \$\{C\.labelTrackingEm\}em; text-transform: uppercase; color: \$\{STEEL_MUTED\}; \}/);
  assert.match(css, /forge-card-value \{ font-size: \$\{C\.value\}px; font-weight: 600; color: \$\{WHITE\};/);
  assert.equal(CARD_FACE.padYPx, 22);
  assert.equal(CARD_FACE.padXPx, 24);
  assert.equal(CARD_FACE.maxWidthPx, 440);
  assert.equal(FORGE_GUNMETAL, "#1A1D21");
  assert.equal(FORGE_STEEL, "#C9D1D9");
  assert.equal(FORGE_CRIMSON, "#D7263D");
});

test("the card counts active mods and updates, with one status line", () => {
  const mods = [{ folder: "a", enabled: true }, { folder: "b", enabled: true }, { folder: "c", enabled: false }];
  const c = cardSummary({ mode: "mods", anticheat: AC_OFF, mods, updates: 2, offer: false });
  assert.deepEqual(c, { active: 2, updates: 2, status: { text: "Updates waiting", tone: "warn" } });
  assert.equal(updatesChip(2), "2 updates");
  assert.equal(updatesChip(1), "1 update");
  assert.equal(updatesChip(0), null);
  assert.equal(activeLabel(2, 3), "2 active");
  assert.equal(activeLabel(0, 0), "No mods");
});

test("the status line: load order OK, problems, lock, offer, setup", () => {
  const mods = [{ folder: "a", enabled: true }];
  const base = { mode: "mods", anticheat: AC_OFF, mods, updates: 0, offer: false };
  assert.deepEqual(cardSummary({ ...base, loadOrder: { error: 0, warn: 0 } }).status, { text: "Load order OK", tone: "ok" });
  assert.deepEqual(cardSummary({ ...base, loadOrder: { error: 1, warn: 0 } }).status, { text: "Load order: 1 problem", tone: "error" });
  assert.equal(cardSummary(base).status.text, "Up to date");
  assert.equal(cardSummary({ ...base, mods: [] }).status.text, "No mods yet");
  assert.equal(cardSummary({ ...base, mods: undefined }).status.text, "Reading...");
  assert.equal(cardSummary({ ...base, offer: true }).status.tone, "warn");
  const locked = cardSummary({ ...base, mode: "locked", anticheat: { products: ["Ricochet"], override_on: false, detected: true }, updates: 3 });
  assert.deepEqual(locked.status, { text: "Locked · Ricochet", tone: "error" });
  assert.equal(locked.updates, 0, "no update chip on a locked game");
  assert.equal(cardSummary({ ...base, mode: "setup" }).status.tone, "hint");
});

// ---- TV review of anygame.80: widths, grids and long errors -------------------

test("nothing on the tab can grow past the screen: width-bound root, wrapping actions, button grids", () => {
  const css = modsCss();
  assert.match(css, /\.\$\{MODS_ROOT\} \{[^\n]*width: 100%; max-width: 100%; min-width: 0; overflow-x: clip;/);
  assert.match(css, /\.\$\{MODS_ROOT\} \* \{ min-width: 0; box-sizing: border-box; \}/);
  assert.match(css, /\.\$\{GRID\} \{ display: grid; grid-template-columns: repeat\(auto-fit, minmax\(\$\{L\.gridMinPx\}px, 1fr\)\);/);
  assert.match(css, /\.\$\{ACTIONS\} \{ display: flex; flex-wrap: wrap;[^\n]*max-width: 60%;/);
  assert.match(css, /\.\$\{WRAP\} \{ white-space: normal; overflow-wrap: anywhere;/);
  assert.ok(MODS_LOOK.gridMinPx * 4 + MODS_LOOK.gapPx * 3 <= 1273 - 2 * MODS_LOOK.panePadXPx, "four buttons across the TV's pane");
  const rom = readCode("RomMods.tsx");
  assert.ok(!/flexWrap: "wrap"/.test(rom), "the ROM tab's buttons are in grids");
  assert.ok(!/line\(`\$\{t\.label\}: \$\{failure/.test(rom), "a failure is never a raw one-liner");
  assert.match(rom, /color=\{WARNING\}/, "a setting that is off is a grey warning");
  const look = read("ModsLook.tsx");
  assert.match(look, /<StatusText text=\{status\.text\} color=\{ROLE_COLOR\[status\.role\]\} \/>/, "the heading's status line");
  assert.match(look, /\{plainError\(status\.text\)\.text\}/, "the card shows the plain sentence only");
});

test("long errors become one plain sentence, the rest behind Details", () => {
  assert.deepEqual(plainError("Install the game to add mods"), { text: "Install the game to add mods" });
  const chd = "PCSX2 game file: the image could not be decoded: unsupported CHD codec b'cdzs' in C:\\Roms\\x.chd";
  assert.deepEqual(plainError(chd), { text: "PCSX2 game file: the image could not be decoded.", detail: chd });
  assert.deepEqual(plainError("Errno 2: no such file"), { text: "Something went wrong.", detail: "Errno 2: no such file" });
  const long = "word ".repeat(60).trim();
  const p = plainError(long);
  assert.ok(p.text.length <= PLAIN_ERROR_MAX + 1, p.text);
  assert.equal(p.detail, long);
  // The line from the TV photo (Not offered, PCSX2, a CHD it cannot decode).
  const crc = "PCSX2 names these by the boot executable's CRC, which could not be read: the image could not be decoded: unsupported CHD codec b'cdzs'";
  assert.equal(plainError(crc).text, "PCSX2 names these by the boot executable's CRC, which could not be read.");
  assert.equal(plainError("Cheats and patches (.pnach) are named by CRC").text, "Cheats and patches (.pnach) are named by CRC", "a bracket is not a cut");
  assert.deepEqual(plainError(""), { text: "" });
  assert.deepEqual(plainError(undefined), { text: "" });
});

test("the VR releases toast posts only what the backend claims as never announced", () => {
  // TV: the same "3 new VR releases" toast at 4:13 and again at 4:17, because
  // every load toasted whatever was unseen (anygame.82).
  const index = readCode("index.tsx");
  const at = index.indexOf("const vrTimer = setTimeout(");
  const timer = index.slice(at, index.indexOf("}, 45000);", at));
  assert.ok(at > 0, "the VR toast timer moved");
  assert.match(timer, /claimVrAnnouncement\(\)/);
  assert.match(timer, /if \(r\?\.count\)/);
  assert.ok(!/getVrReleases|r\.new\b/.test(timer), "never toasts the unseen count");
  assert.match(read("api.ts"), /callable<\[\], \{ ok: boolean; count: number; first: string; ids: string\[\] \}>\(\s*"claim_vr_announcement"/);
});

test("the ROM card: status wraps to two lines, the X prompt on its own line, as tall as its neighbours", () => {
  // TV (anygame.82): "Install the game to ad..." cut beside a crowding X MODS,
  // and the card about 12 px taller than Save sync.
  const css = modsCss();
  const rule = (sel) => {
    const at = css.indexOf(sel);
    assert.ok(at >= 0, sel);
    return css.slice(at, css.indexOf("}\n", at));
  };
  const slot = rule(".romm-ext-card > .${CARD}.${CARD} {");
  assert.match(slot, /flex: 1 1 auto;/, "fills the slot the row stretched");
  assert.match(slot, /contain: size;/, "its content never decides the row's height");
  assert.match(slot, /overflow: hidden;/);
  assert.ok(!/height: calc\(100%/.test(css), "no percentage height (it grew the card past the row)");
  // 1.22.7 (Core 3.4.25 AF1): the slot is found by The Collector's data-extension-id, never by a relational selector.
  assert.match(css, /\.romm-ext-card\[data-extension-id="\$\{FORGE_CARD_ID\}"\] \{ display: flex; flex-direction: column; box-sizing: border-box; min-height: \$\{C\.slotMinHeightPx\}px; \}/);
  assert.match(css, /\.forge-card-status \{ white-space: normal;[^\n]*-webkit-line-clamp: \$\{C\.statusLines\};/);
  assert.match(css, /\.forge-card-prompt \{ display: flex; justify-content: flex-end; \}/);
  assert.equal(CARD_FACE.statusLines, 2);
  assert.match(css, /text-align: left !important;/, "the label is not centred by Steam's button style");
  const face = read("ModsLook.tsx");
  const at = face.indexOf("export function CardFace(");
  const body = face.slice(at, face.indexOf("\n}\n", at));
  assert.match(body, /<span className="forge-card-status"/);
  assert.match(body, /<span className="forge-card-prompt">\s*<Prompt button="X"/, "the prompt has its own line");
  // Everything fits 150 px: padding, label, the big number, two status lines, the prompt.
  const lines =
    CARD_FACE.slotPadTopPx + CARD_FACE.slotPadYPx + CARD_FACE.slotLabelLinePx + CARD_FACE.value +
    2 * Math.ceil(16 * 1.2) + 22 + 3 * CARD_FACE.slotGapPx;
  assert.ok(lines <= CARD_FACE.slotMinHeightPx, `${lines}px`);
  // 1.22.3 (Core 3.4.11 tour 25): the label's line starts 20 px below the slot
  // (the 4 px inset included) in a 22 px line, as The Collector's card titles,
  // so "MODS" and "SAVE SYNC" sit at one height.
  assert.equal(CARD_FACE.slotPadTopPx - CARD_FACE.slotInsetPx, 20);
  assert.equal(CARD_FACE.slotLabelLinePx, 22);
  assert.match(slot, /padding: \$\{C\.slotPadTopPx\}px \$\{C\.slotPadXPx\}px \$\{C\.slotPadYPx\}px !important;/);
  assert.match(slot, /justify-content: flex-start !important;/);
  assert.match(css, /\.forge-card-label \{ line-height: \$\{C\.slotLabelLinePx\}px; \}/);
  assert.match(css, /\.forge-card-prompt \{ margin-top: auto; \}/);
});

// ---- 1.22.5: the Mods tab's fresh coat (Core 3.4.23 queue AC3 / AC4) -----------

test("AC3/AC4 top block: the installed count and one primary action, Set up for a game that is not set up", () => {
  assert.deepEqual(topActions({ mode: "mods", managed: true }), { primary: "browse", others: ["forge"] });
  assert.deepEqual(topActions({ mode: "setup", managed: false }), { primary: "setup", others: [] });
  assert.deepEqual(topActions({ mode: "locked", managed: true }), { others: ["forge"] }, "nothing new goes on a locked game");
  assert.deepEqual(topActions({ mode: "locked", managed: false }), { others: [] });
  assert.equal(BROWSE_MODS, "Browse mods");
  assert.equal(OPEN_IN_FORGE, "Open in Forge");
  assert.equal(SET_UP, "Set up...");
  assert.equal(installedCountLine(0, 0), "No mods installed");
  // The approved spec: active of total ("2 of 3 on").
  assert.equal(installedCountLine(1, 1), "1 of 1 on");
  assert.equal(installedCountLine(3, 3), "3 of 3 on");
  assert.equal(installedCountLine(3, 2), "2 of 3 on");
  // The one place the main tab names the plugin is the button that goes there.
  assert.ok(!mainTabSafe(OPEN_IN_FORGE));
  const steam = readCode("GameModsSection.tsx");
  const sat = steam.indexOf('<ModsRoot className="forge-tabpane">');
  const stab = steam.slice(sat, steam.indexOf("</ModsRoot>", sat));
  assert.match(stab, /<ModsHeader counts=\{countText\}[^\n]*actions=/);
  assert.match(steam, /const top = topActions\(\{ mode, managed: Boolean\(game\) \}\);/);
  assert.match(steam, /\{BROWSE_MODS\}/);
  assert.match(steam, /\{OPEN_IN_FORGE\}/);
  assert.match(steam, /\{SET_UP\}/);
  assert.ok(!/label="Setup"/.test(steam), "no Set up row below: it is the top's primary");
  // Each page has exactly one primary in its top block.
  assert.match(steam, /\.\.\.\(top\.primary \? \[action\(top\.primary, true\)\] : \[\]\), \.\.\.top\.others\.map\(\(a\) => action\(a, false\)\)/);
  const look = read("ModsLook.tsx");
  assert.match(look, /<Focusable className="forge-top-actions" flow-children="row">/, "the actions are a D-pad row");
});

test("AC3/AC4 Option B rows: installed mods first with Steam's toggle, hairlines, nothing boxed", () => {
  assert.equal(KICKER_INSTALLED, "Installed");
  assert.equal(modStateLine({ version: "1.2", enabled: true }), "v1.2 · On");
  assert.equal(modStateLine({ version: "v0.9", enabled: false }), "v0.9 · Off");
  assert.equal(modStateLine({ enabled: true, togglable: false }), "Always on");
  const steam = readCode("GameModsSection.tsx");
  const sat = steam.indexOf('<ModsRoot className="forge-tabpane">');
  const stab = steam.slice(sat, steam.indexOf("</ModsRoot>", sat));
  const order = ["<ModsHeader", "kicker={KICKER_INSTALLED}", "kicker={KICKER_ENHANCEMENTS}", "kicker={KICKER_LIBRARY}"].map((k) => stab.indexOf(k));
  assert.ok(order.every((i, n) => i >= 0 && (n === 0 || i > order[n - 1])), `order ${order}`);
  const rows = steam.slice(steam.indexOf("function InstalledRows("), steam.indexOf("// ---- Upscaling"));
  assert.match(rows, /<ToggleRow[\s\S]*on=\{m\.enabled\}[\s\S]*canSwitch=\{m\.togglable !== false\}[\s\S]*onToggle=\{\(\) => onToggle\(m\)\}/);
  assert.match(rows, /\{hasUpdate \? "Update" : "Open"\}/, "Open / Update kept");
  assert.match(rows, /title=\{`All \$\{list\.length\} mods`\} hint=\{OPEN_IN_FORGE\} onClick=\{onManager\}/, "the rest are one press away");
  assert.ok(!/DialogButton/.test(steam), "every Steam-tab control is ModsLook's");
  const rom = readCode("RomMods.tsx");
  assert.match(rom, /<ToggleRow\s[\s\S]*on=\{e\.enabled\}[\s\S]*onToggle=\{\(\) => toggle\(list, e\)\}/, "built-in patches and cheats are toggle rows");
  assert.match(rom, /kicker=\{KICKER_INSTALLED\}/);
  const look = read("ModsLook.tsx");
  // The pill is Steam's toggle (its classes), coloured as Core colours it, and takes no focus.
  assert.match(look, /className=\{`\$\{PILL\} \$\{T\.Toggle\}\$\{on \? ` \$\{T\.On\}` : ""\}`\} aria-hidden="true"/);
  assert.match(look, /<span className=\{T\.ToggleRail\} \/>\s*<span className=\{T\.ToggleSwitch\} \/>/);
  const pill = look.slice(look.indexOf("function pillCss("), look.indexOf("/** The stylesheet"));
  assert.match(pill, /pointer-events: none/);
  assert.match(pill, /\.\$\{T\.On\} \.\$\{T\.ToggleRail\} \{ background-color: \$\{FOCUS_BAR\} !important;/, "on: Core's crimson track");
  assert.match(pill, /\.\$\{T\.ToggleRail\} \{ background-color: \$\{GUNMETAL_RAISED\} !important;/, "off: the raised gunmetal track");
  assert.match(pill, /\.\$\{T\.ToggleSwitch\} \{ background-color: \$\{TOGGLE_OFF_KNOB\} !important;/);
  assert.ok(!/border-radius|width:|height:/.test(pill.slice(0, pill.indexOf("return `${base}\n${p} { position"))), "Steam's geometry is never rewritten");
  const css = modsCss();
  assert.match(css, /\.\$\{ITEM\} \+ \.\$\{ITEM\} \{ border-top: 1px solid \$\{HAIRLINE\}; \}/, "a thin hairline between two rows");
  assert.match(look, /const HAIRLINE = alpha\(WHITE, L\.hairlineAlpha\);/);
  assert.equal(MODS_LOOK.hairlineAlpha, 0.08);
  assert.ok(!/position: sticky|position: fixed/.test(css), "no band of our own under the tab row (Core keeps the content below it)");
  assert.ok(!/margin-top: -|top: -/.test(css), "nothing pulled up under the tab row");
  assert.match(look, /const STILL = "transition: none !important; animation: none !important;";/);
  assert.match(css, /\$\{STILL\} font-size/, "no flash on mount or focus");
});

test("AC4: The Collector's generic ROM-page button rule leaves Forge's rows and buttons alone", () => {
  // 3.4.22 tour 31: Forge's rows drew as raised grey slabs on the ROM page:
  // The Collector paints every plain Decky button without an inline background.
  const look = read("ModsLook.tsx");
  const navrow = look.slice(look.indexOf("export function NavRow("), look.indexOf("export function Pill("));
  assert.match(navrow, /style=\{\{ background: "transparent" \}\}/);
  const toggle = look.slice(look.indexOf("export function ToggleRow("), look.indexOf("export interface DetailItem"));
  assert.match(toggle, /style=\{\{ background: "transparent" \}\}/);
  const btn = look.slice(look.indexOf("export function Btn("), look.indexOf("export function Chip("));
  assert.match(btn, /style=\{\{ background: GUNMETAL_CONTROL,/);
  assert.match(read("palette.ts"), /export const GUNMETAL_CONTROL = "#23282E";/);
  assert.match(read("palette.ts"), /export const TOGGLE_OFF_KNOB = "#D6DCE4";/);
});

test("approved spec: one last row, Load order, backups & folders, holds what the Saves and Load order rows did", () => {
  assert.equal(TOOLS_ROW_TITLE, "Load order, backups & folders");
  assert.ok(mainTabSafe(TOOLS_ROW_TITLE));
  const t = (o) => toolActions({ loadOrder: false, locked: false, savesFound: false, managed: false, ...o });
  assert.deepEqual(t({}), [], "nothing to offer: no row");
  assert.deepEqual(t({ managed: true }), ["restorepoints", "storage"]);
  assert.deepEqual(t({ managed: true, loadOrder: true, savesFound: true }), ["loadorder", "sort", "profiles", "saves", "restorepoints", "storage"]);
  assert.deepEqual(t({ managed: true, loadOrder: true, locked: true }), ["loadorder", "restorepoints", "storage"], "no writers on a locked game");
  assert.deepEqual(t({ savesFound: true }), ["saves"], "a game not set up can still restore its saves");
  const steam = readCode("GameModsSection.tsx");
  const sat = steam.indexOf('<ModsRoot className="forge-tabpane">');
  const stab = steam.slice(sat, steam.indexOf("</ModsRoot>", sat));
  assert.match(stab, /<Section kicker=\{KICKER_LIBRARY\}>\s*<NavRow title=\{TOOLS_ROW_TITLE\} hint=\{toolsHint\} disabled=\{busy\} onClick=\{toolsSheet\} \/>/);
  assert.ok(stab.lastIndexOf("TOOLS_ROW_TITLE") > stab.indexOf("kicker={KICKER_ENHANCEMENTS}"), "it is the last row");
  assert.ok(!/LoadOrderEntry|label="Saves"|label="Load order"/.test(steam), "the separate rows are gone");
  // Every action the old rows had is in the sheet.
  for (const run of [/loadorder: \(\) => openForgeLoadOrder\(loScope\)/, /sort: sortLo/, /profiles: \(\) => openProfiles\(loScope, lo,/, /saves: restoreSaves/, /restorepoints: \(\) => game && openRestorePoints\(game,/, /storage: \(\) => openStorage\(game\)/]) {
    assert.match(steam, run);
  }
  assert.match(steam, /if \(isGameRunning\(appId\)\) \{\s*toaster\.toast\(\{ title: "Close the game first"/, "Sort still refuses while the game runs");
  const tools = readCode("ModTools.tsx");
  assert.match(tools, /export function openRestorePoints\(game: SupportedGame, onChanged: \(\) => void\): void/);
  assert.match(tools, /export function openStorage\(game\?: SupportedGame\): void/);
});
