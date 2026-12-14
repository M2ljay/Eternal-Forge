# Changelog (Eternal releases)

Forge's earlier builds are described commit by commit (`1.21.40-anygame.N`).
From here on each GitHub release of M2ljay/Eternal-Forge has a section.

## 1.22.8

Settings on Core's design (Core 3.5.5, Mark V):

- The Settings tab follows Core's look: no boxes around the groups, each
  group a small heading with a one-line hint, the rows straight on the
  starfield. With Core 3.5.1 or newer the switches, the Remove Modded
  collection row, the headings and the cautions are drawn with Core's own
  plugin kit, so they look and move exactly like Core's settings (Core's
  crimson switch, never Steam's blue). Without Core, Forge keeps its own
  controls.
- Cautions (high parallel downloads, a large download-ahead buffer, unpacking
  ahead off) are a short line in Core's crimson words instead of an amber
  box.
- Forge's crimson is Core's crimson (`#E0314A`) everywhere, including the
  update dots on game tiles.
- The Remove Modded collection message shows as a Core notification when
  Core is installed.

## 1.22.7

Quick Access in Core's look, for real this time (Core 3.4.25, tour 3.4.24
capture 93):

- 1.22.6's rows never reached the screen: Core's Quick Access stylesheet
  outranked them, so the panel still showed a stack of grey boxes. The rows
  now sit straight on the starfield with a thin line under each; a selected
  row shows Core's grey plate with the crimson bar on its left, and **Open Mod
  Browser** is dark gunmetal until selected, then crimson with a short white
  line.
- A row no longer lights up because the hidden mouse pointer rests on it;
  only the controller's selection does.
- The Mods card's slot on The Collector's ROM pages is found without the
  `:has()` selector, which Core keeps out of every stylesheet because it made
  Steam's Library stutter.
- The small red dot on a Library cover whose game has a mod update waiting is
  now set once on each cover as it appears, instead of by a style rule Steam
  re-checked across the whole Library on every change, which could make
  scrolling stutter while an update was waiting. It looks the same.

## 1.22.6

Quick Access in Core's look (Core 3.4.24):

- The panel's buttons are rows straight on the starfield with a thin line
  under each, as in Assemble, Awesome Mix and The Collector, instead of a stack
  of grey boxes: Updates, Downloads, the installed mods, Plugin Settings, Sign
  out, Report a problem and the rest. A selected row shows Core's grey plate
  with the short crimson bar on its left.
- **Open Mod Browser** is dark gunmetal until selected, then crimson with a
  short white line.
- Dropdowns and the Downloads progress fill keep their look.

## 1.22.5

A fresh coat for the Mods tab on Steam game pages and The Collector's ROM pages
(Core 3.4.23 queue, AC3 and AC4):

- The top of the tab: "Mods & Enhancements", the installed mods count for the
  game, active of total ("2 of 3 on", "No mods installed"), with its status, and
  one clear primary action beside it: **Browse mods** (with **Open in Forge**,
  the game's My Mods page, on Steam games). A game that is not set up has
  **Set up...** there instead of a Set up row further down.
- Rows straight on the starfield with a thin hairline between two (Option B),
  no boxes and no grey slabs: on the ROM page the rows had drawn as raised grey
  bars because The Collector paints every plain button on its page; Forge's
  rows and buttons now keep their own look there.
- Installed mods come first, under INSTALLED: each with its name, version and
  state, and Steam's own toggle in Core's colours (crimson when on); A on the
  row switches the mod, Open / Update stay beside it, and "All N mods · Open in
  Forge" ends a long list. On ROM pages the built-in patches and cheats are
  toggle rows too (they were On / Off buttons).
- ENHANCEMENTS (Upscaling, HD Texture Packs, Cheats & Patches) are rows with
  compact buttons.
- Steam games: the tab ends with one row, **Load order, backups & folders**,
  in place of the Saves and Load order rows. It opens Forge's tools for the
  game: Load order..., Sort load order and Load order profiles... (supported
  games; no writers on a locked game), Restore saves... (with Ludusavi),
  Restore points... and Backups & folders... (Forge's storage). Its hint
  carries a load-order problem or the last save backup; load-order problems
  also show in the status line at the top. ROM pages keep Other files and
  Details under LIBRARY.
- Buttons rest in Core's gunmetal (#23282E); the primary turns flat Core
  crimson with the short white line only while focused; other buttons take
  the grey plate and the short crimson line; wide rows the plate and the 3 px
  crimson bar. Nothing animates in.
- The tab adds no band of its own under the tab row: Core keeps the content
  below it.

## 1.22.4

Game-view parity with Core 3.4.19 (Gemini's W19 spec, section 3 "Mods"):

- Mods tab, Steam and ROM pages: no more dark boxes (one on Steam, three
  stacked on ROM pages). Everything sits on the starfield under one heading,
  "Mods & Enhancements", with the counts and status on the line under it and
  grey-caps ENHANCEMENTS and LIBRARY over the rows.
- Focus: wide rows the grey plate with the crimson bar in a gutter of its own;
  compact buttons a short 28 x 3 px crimson line underneath, inside the button.
- ROM page: console rows instead of plumbing. "HD Texture Packs · Browse…",
  "Cheats & Patches · Browse…" and "Browse Community Mods" open a short list of
  sources (GameBanana, Nexus Mods, your Downloads, the texture and cheat sites).
  "No mods installed by Forge yet", "Open folder", "Load Texture Replacements:
  can't be read" and the .pnach / CRC text left the tab; they are under
  Details, with the emulator, the folders, each setting, why something isn't
  offered, and Open folder. A setting that is off still shows, with Turn on.
- The main tab no longer names Forge, PCSX2 or RomM, nor shows file paths or
  extensions: the status reads "Ready" (the Activity card keeps
  "Ready · PCSX2"), a mod installed from a file drops its extension, and files
  added some other way are under "Other files · Manage…".
- Steam page: Upscaling no longer shows OptiScaler's file name ("as
  dxgi.dll"); it is in More....
- Class names Core keys on are unchanged; new ones: `forge-title`,
  `forge-kicker`, `forge-section`, `forge-navrow`.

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
