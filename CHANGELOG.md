# Changelog (Eternal releases)

Forge's earlier builds are described commit by commit (`1.21.40-anygame.N`).
From here on each GitHub release of M2ljay/Eternal-Forge has a section.

## 1.22.3

- Quick Access: the "Forge" title sits where every plugin's title does (it was
  further right and lower). The version left the top right; it is now the last
  line of Forge's settings page ("Forge 1.22.3").
- Nexus Mods account: "Status checking…" no longer stays. Opening the panel
  scanned every game's mods twice, and the account check waited behind them; the
  scan now runs once per open, the status is asked for when Forge loads, the
  last answer shows at once on the next open, and the row is left out until there
  is an answer. Without a key it reads "Not signed in".
- Selection follows Core's focus standard: buttons, chips and pills turn grey
  with a crimson line underneath, rows and the Mods card grey with a crimson bar
  on the left, the crimson button keeps its colour with a white line. Nothing
  lifts or grows, and the bar no longer bends into a crescent on rounded buttons.
- Mods tab with nothing installed: "No mods yet" as the pane's heading, in Core's
  look, instead of a stray line; "Not set up yet" no longer says "press X" inside
  the tab.
- ROM page: the Mods card's title sits at the same height as The Collector's
  Save sync title, and the tab's last line reads "Before anything is installed or
  switched you see what will change, and anything replaced or removed is backed
  up first."

## 1.22.2

- Corners follow Core's corner rule: the Mods tab's panes and the card take Core's
  float radius, buttons and rows the control radius, chips the small one (they
  were square beside Core's rounded cards: "boxes half square, half round").
- ROM page: the Mods card fills The Collector's rounded slot edge to edge in
  gunmetal. The Collector's generic button style had painted it as a lighter
  square box inset in the slot and cut off at the right.

## 1.22.1

- Quick Access header: the version alone (was `v1.22.0 · unofficial beta`). The
  notice that Forge is unofficial and in beta now sits at the foot of Forge's
  settings page, in plain words, and stays first in the README.

## 1.22.0

First Eternal release, for Core. Version mapping: **1.22.0 follows
1.21.40-anygame.83** (same code plus the changes below); releases are numeric
`X.Y.Z` from now on, tagged `v<version>`.

- Installs into the `eternal-forge` folder (still shown as Forge). The release
  asset is `Eternal-Forge-1.22.0.zip` with `Eternal-Forge-1.22.0.zip.sha256`;
  Core installs and updates Forge from the latest GitHub release.
- On first start, copies settings (Nexus API key), data (mod records, stashed and
  parked files, restore points, save backups, kept installers, downloads) and
  logs from the old `Nexus Mods` folders, once. Nothing is moved, deleted or
  overwritten; install scratch folders are skipped. An `nxm://` handler
  registered from the old folder is registered again from the new one.
- Under Core, Forge no longer offers plugin updates or reinstalls itself.
  Without Core the release-branch channel works as before, and no longer falls
  back to upstream's store when the version lacks `-anygame`.
- Author line: M2ljay (Eternal), based on decky-nexus by Michael Finney
  (RedRanger14). Upstream's BSD-3-Clause licence is unchanged.
