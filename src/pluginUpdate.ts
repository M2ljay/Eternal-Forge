/** Updating the plugin itself, from Gaming Mode.
 *
 * The README said for months that this was impossible because Decky's
 * plugin folder is owned by root. That confused "this plugin cannot
 * write it" with "it cannot happen". Decky Loader owns that folder and
 * runs as root, and it exposes installation over its own websocket
 * router as `utilities/install_plugin`, which is exactly the route its
 * store uses. So the plugin cannot install itself, but it can ask the
 * thing that can, and the user confirms in Decky's own prompt.
 *
 * What the loader does once asked (backend/decky_loader/browser.py):
 * downloads the artifact, refuses it on a SHA-256 mismatch, unzips it
 * into the plugin folder and fixes permissions. Nothing here needs a
 * password, Desktop Mode, or a terminal.
 */

/** Decky's own install kinds. The loader's prompt reads from this, so
 * sending UPDATE is what makes it say update rather than install.
 * backend/decky_loader/browser.py: PluginInstallType. */
export const DECKY_INSTALL_TYPE_UPDATE = 2;

export interface PluginUpdate {
  ok: boolean;
  current: string;
  update_available: boolean;
  version?: string;
  artifact?: string;
  hash?: string;
  /** The release body, as published. Markdown, and possibly empty. */
  notes?: string;
}

/** The loader's websocket router, as the loader's own frontend uses it.
 *
 * Deliberately typed loosely and reached through `window`: this is an
 * internal of Decky rather than part of @decky/api, so it may not be
 * there. Every caller must cope with that instead of assuming it.
 */
interface DeckyRouter {
  call<T = unknown>(route: string, ...args: unknown[]): Promise<T>;
}

export function deckyRouter(): DeckyRouter | undefined {
  const be = (window as unknown as { DeckyBackend?: DeckyRouter }).DeckyBackend;
  return typeof be?.call === "function" ? be : undefined;
}

/** Can this device update the plugin from Gaming Mode at all?
 *
 * If Decky ever renames the route or drops the global, the honest
 * answer is the manual instructions, not a button that does nothing.
 */
export function canSelfUpdate(): boolean {
  return Boolean(deckyRouter());
}

/** "1.11.2" -> [1, 11, 2]. Anything unparsable counts as 0 so a bad
 * version string cannot throw inside a render. */
export function versionParts(v: string): number[] {
  return String(v ?? "")
    .trim()
    .replace(/^[vV]/, "")
    .split(".")
    .slice(0, 4)
    .map((p) => {
      const m = /^\d+/.exec(p);
      return m ? parseInt(m[0], 10) : 0;
    });
}

/** Strictly newer, never equal and never older.
 *
 * A string compare puts 1.9.9 above 1.11.0, which would have offered a
 * downgrade the day this shipped. It also matters for dev builds: the
 * device often runs a version ahead of the store, and it must not be
 * nagged to go back.
 */
export function isNewerVersion(current: string, latest: string): boolean {
  if (!latest) return false;
  const a = versionParts(current);
  const b = versionParts(latest);
  const len = Math.max(a.length, b.length, 3);
  for (let i = 0; i < len; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (y !== x) return y > x;
  }
  return false;
}

/** The name Decky knows this plugin by: plugin.json's "name", and what
 * Decky shows in the Quick Access Menu. utilities/install_plugin finds the
 * installed copy by this name (browser.py: find_plugin_folder), so it must
 * equal plugin.json's name or Decky installs beside it instead of updating.
 * The FOLDER the zip unpacks into is a different thing: package.json's
 * pluginFolder, "eternal-forge" since 1.22.0 ("Nexus Mods" before, copied once
 * by py_modules/legacy_migration.py). Decky keys settings, data and logs by
 * the folder. Under Eternal Core this updater is off: Core installs and
 * updates Forge (the backend never offers an update there). */
export const PLUGIN_NAME = "Forge";

/** Where this fork publishes its builds: the "release" branch of its own
 * repository, holding update.json and the zip beside it. */
export const FORK_RELEASE_RAW =
  "https://raw.githubusercontent.com/M2ljay/Eternal-Forge/release/";

/** The artifact must come from this fork's own release channel.
 *
 * The loader installs whatever URL it is handed, so this is the last
 * point where that is checked on our side. The backend checks it too;
 * both, because it is the one field that decides what code runs.
 *
 * One zip file directly on that branch, nothing else: a prefix check
 * alone would accept ".../release/../../other/repo/...", which the
 * loader's HTTP client resolves into somebody else's repository. The
 * upstream store's releases are not trusted either: installing one would
 * replace this fork with upstream.
 */
export function trustedArtifact(url?: string): boolean {
  if (typeof url !== "string" || !url.startsWith(FORK_RELEASE_RAW)) {
    return false;
  }
  const file = url.slice(FORK_RELEASE_RAW.length);
  return /^[A-Za-z0-9][A-Za-z0-9_-]*(?:\.[A-Za-z0-9_-]+)*\.zip$/.test(file);
}

/** A SHA-256 as Decky compares it: 64 lowercase hex digits. Decky skips
 * its hash check entirely when the hash is empty, so anything else is
 * refused before it gets there. */
export function trustedHash(hash?: string): boolean {
  return typeof hash === "string" && /^[0-9a-f]{64}$/.test(hash);
}

export function pluginUpdateLabel(u?: PluginUpdate): string {
  if (!u?.update_available || !u.version) return "";
  return `Plugin update: v${u.version}`;
}

export function pluginUpdateBody(u?: PluginUpdate): string {
  if (!u?.update_available || !u.version) return "";
  return (
    `You have v${u.current}. Decky will ask you to confirm, then ` +
    `download and install it. Your mods, API key and settings are not ` +
    `touched.`
  );
}

/** Reasons this cannot proceed, as something a person can act on. "" when
 * it can. */
export function pluginUpdateBlocked(u?: PluginUpdate): string {
  if (!u?.update_available) return "";
  if (!trustedArtifact(u.artifact) || !trustedHash(u.hash)) {
    return "The update could not be verified, so it was not offered.";
  }
  if (!canSelfUpdate()) {
    return (
      "This build of Decky cannot install plugins from here. Update from " +
      "Desktop Mode instead, as the README describes."
    );
  }
  return "";
}

/** Decky's PluginInstallType.REINSTALL: same version, its prompt says so. */
export const DECKY_INSTALL_TYPE_REINSTALL = 1;

/** The backend's answer to prepare_plugin_update. */
export interface PrepareResult {
  ok: boolean;
  reason?: "busy" | "blocked" | "helpers_running" | "helpers_stuck" | string;
  message?: string;
  helpers?: string[];
  closed?: string[];
}

/** What a hand-off needs from the page: the backend's preparation, and a
 * way to ask the user before Forge closes its own helper tools.
 *
 * Why a preparation at all: Decky v3.3.1 replaces the plugin by deleting
 * its folder and extracting the zip over it (browser.py), and on Windows
 * both stop at the first file another process holds. Its stop of this
 * plugin is TerminateProcess, which leaves any tool the plugin started
 * running. Half-copied plugins were the result. */
export interface HandOffHooks {
  prepare: (closeHelpers: boolean) => Promise<PrepareResult>;
  confirmClose: (helpers: string[], message: string) => Promise<boolean>;
}

/** Get the plugin ready, then hand the install to Decky. "" once Decky has
 * the request (it then shows its own prompt), else what stopped it. */
export async function handOffToDecky(
  target: { version?: string; artifact?: string; hash?: string },
  installType: number,
  hooks?: HandOffHooks
): Promise<string> {
  if (!trustedArtifact(target.artifact) || !trustedHash(target.hash)) {
    return "The update could not be verified, so it was not offered.";
  }
  const router = deckyRouter();
  if (!router) return "Decky's installer is not available on this build.";
  if (!target.version) return "Nothing to install.";
  if (hooks) {
    let ready: PrepareResult | undefined;
    try {
      ready = await hooks.prepare(false);
      if (!ready.ok && ready.reason === "helpers_running") {
        const go = await hooks.confirmClose(ready.helpers ?? [], ready.message ?? "");
        if (!go) return "Update cancelled.";
        ready = await hooks.prepare(true);
      }
    } catch (e) {
      // A backend that cannot answer is most likely the broken install this
      // is about to repair, so it must not be able to block the repair.
      console.warn("Forge: update preparation unavailable, continuing", e);
      ready = undefined;
    }
    if (ready && !ready.ok) {
      return ready.message || "Forge is busy. Try again in a moment.";
    }
  }
  try {
    await router.call(
      "utilities/install_plugin",
      target.artifact,
      // Must match plugin.json's name, which is how Decky finds the
      // installed copy, or it installs a second copy beside this one.
      PLUGIN_NAME,
      target.version,
      target.hash,
      installType
    );
    return "";
  } catch (e) {
    return `Decky refused the update: ${String(e)}`;
  }
}

/** Ask Decky Loader to install the newer build.
 *
 * Returns "" once the request is with Decky, which then shows its own
 * confirmation prompt. Returning early does NOT mean the update
 * happened: the user still has to confirm, and Decky restarts the
 * plugin afterwards.
 */
export async function requestPluginUpdate(
  u: PluginUpdate,
  hooks?: HandOffHooks
): Promise<string> {
  const blocked = pluginUpdateBlocked(u);
  if (blocked) return blocked;
  return handOffToDecky(u, DECKY_INSTALL_TYPE_UPDATE, hooks);
}

/** The backend's verdict on its own install (get_install_integrity). */
export interface InstallIntegrity {
  ok: boolean;
  status: "checking" | "ok" | "broken" | "no_manifest" | "unknown" | string;
  label?: string;
  problems?: string[];
  problem_count?: number;
  import_failures?: Record<string, string>;
}

/** The notice for a copy that did not finish, or "" when there is none.
 * Plain words: it is read on a TV from a couch. */
export function integrityNotice(r?: InstallIntegrity): string {
  if (!r) return "";
  if (r.status === "broken") {
    return `Forge's last update didn't finish copying. Reinstall ${r.label || "it"}.`;
  }
  const failed = Object.keys(r.import_failures ?? {});
  if (failed.length) {
    return `Part of Forge didn't load (${failed.slice(0, 3).join(", ")}). Reinstall ${r.label || "it"}.`;
  }
  return "";
}

/** How long to leave the button saying "waiting" before letting it be
 * pressed again.
 *
 * Decky's confirmation prompt can be cancelled and nothing tells us when
 * it was, so the only way back is a clock. Without one the button stayed
 * disabled for good.
 *
 * Six seconds: Michael cancelled a prompt and found twenty-five too long
 * to sit there. The prompt itself appears in about one, so this only has
 * to cover that. The cost of being brief is that the button goes live
 * again a few seconds into a real install, which is harmless: the poll
 * below flips it to "Updated" as soon as the new version is running.
 */
export const UPDATE_WAIT_MS = 6_000;

/** Whether the update request has visibly finished.
 *
 * "Finished" means the running version is now at least the one that was
 * offered. Checked rather than assumed, because after Decky installs the
 * update it restarts the plugin, and this page belongs to the instance
 * being replaced: it cannot rely on being told.
 */
export function updateLanded(offered: string, running?: string): boolean {
  if (!offered || !running) return false;
  return !isNewerVersion(running, offered);
}

/** Release notes, flattened into lines a panel can show.
 *
 * Deliberately not a Markdown renderer. It strips the handful of marks
 * the release notes actually use, keeps headings and bullets legible as
 * text, and drops the trailing legal line and the install instructions,
 * which are the two sections nobody reading an update prompt needs.
 */
export function formatReleaseNotes(md?: string, maxLines = 40): string[] {
  if (!md) return [];
  const out: string[] = [];
  // Everything before the first heading is the release notes' standing
  // preamble: what the plugin is, and that it needs Premium. True, and
  // worthless to somebody who already has it installed and is looking at
  // an update prompt. It also filled the whole collapsed view, pushing
  // the actual changes behind "Show more".
  let skipping = /^##+\s/m.test(md);
  for (const raw of md.replace(/\r/g, "").split("\n")) {
    const line = raw.trimEnd();
    if (/^##+\s/.test(line)) {
      const heading = line.replace(/^##+\s*/, "").trim();
      // The two sections that are noise here: the reader is already
      // installing it, and the footer is boilerplate.
      skipping = /^(installing|supported games)$/i.test(heading);
      if (!skipping) out.push(heading.toUpperCase());
      continue;
    }
    if (skipping) continue;
    if (/^---+$/.test(line)) break; // the footer rule ends the useful part
    const text = line
      .replace(/^[-*]\s+/, "- ")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .trim();
    if (!text) {
      if (out.length && out[out.length - 1] !== "") out.push("");
      continue;
    }
    out.push(text);
    if (out.length >= maxLines) break;
  }
  while (out.length && out[out.length - 1] === "") out.pop();
  return out;
}
