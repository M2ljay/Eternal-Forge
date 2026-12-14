# Design language

Rules for the plugin's own full-screen pages (Store, Mod detail,
Collection detail, Downloads, My Mods, Updates), and the Quick Access
panel's look.

The Quick Access panel (since 1.22.6, Core 3.4.24) draws Core's Option B
rows, as Assemble, Awesome Mix and The Collector do (`src/qamLook.ts`, under
the panel's root class `forge-qam`): a button alone in its row is a flat row
on the starfield, text from the left, a white 8 % hairline under it, focused
Core's row form (the `#4B545D` plate and the 3px crimson bar inside the left
edge); a button beside others is transparent with the 28px short line when
focused; the primary (*Open Mod Browser*) is gunmetal `#23282E` at rest and
flat crimson with the white short line focused. Dropdowns, the Downloads
progress fill and a running install's sweep keep their own look. Its status
notes take the palette below. Core's own Quick Access rule carries an id
boost (`:not(#core-ui-boost)`), so the panel's scope carries two ids of its
own (`QAM_BOOST`, since 1.22.7): repeated classes never outrank an id, which is
why 1.22.6's rows still showed Core's grey boxes on the TV. The plate follows
Steam's focus only, never the mouse pointer.

Written down because "looks about right" kept producing rows of buttons
at four different widths. Every size here should be derivable from a
rule, not chosen by eye.

## Symmetry and asymmetry are both deliberate

The governing rule: **if two elements are not the same size, the
difference must come from a rule the eye can infer.** A button that is
merely *bigger* reads as a mistake; a button that spans exactly the two
beneath it reads as a decision.

Concretely, on the detail pages:

- Every button in a row is the **same width**. They share the row's
  space equally (`flexBasis: 0; flexGrow: 1`), so they shrink and grow
  together as actions appear and disappear. No button gets a wider slot
  for being more important.
- The page's **one main action** (Install this mod / Install the
  collection) sits alone on the row above, and is **exactly as wide as
  the whole row beneath it**. Its prominence comes from spanning them
  and from being taller (44px vs default), not from an arbitrary width.
- This is what `ACTION_COLUMN` + `actionColumnWidth(count)` in
  `theme.ts` implement: the column is `count × 240 + gaps` wide, the
  hero is `100%` of it, and the secondaries divide it. Two buttons below
  means a hero two buttons wide; three means three.

So: buttons within a row are symmetric; the hero is asymmetric to them
by an exact multiple. Both are legible as intent.

## Sizes

| Token | Value | Notes |
|---|---|---|
| `ACTION_BUTTON_MAX` | 240px | one action's natural width |
| `ACTION_GAP` | 10px | between buttons, and between the two rows |
| hero height | 44px | the only height that differs, and only for the one main action |
| tile width (store rails) | 195px | 5 tiles + the View-all card fit 1280 without scrolling |

Rails are sized so their **exit is visible**: a "View all" card the user
has to scroll to find may as well not exist. If a rail's length changes,
re-check that `n × TILE_WIDTH + gaps` still fits the screen.

## Labels

Buttons never wrap. A two-line label makes its button taller than its
neighbours and breaks the row's rhythm, which is worse than the words
being shorter. `ACTION_BUTTON` carries `nowrap` + ellipsis as a
backstop, but the real fix is the label: prefer `+ optional (12)` over
`Install All (inc 12 optional)`.

## Page furniture

Shared in `chrome.tsx` so the three full-screen pages read as one app:

- **`PageBackdrop`** — the page's own artwork, faded and (for arbitrary
  mod art) blurred, behind the header. It scrolls away with the content
  so it never competes once the user is reading.
- **`SectionHeading`** — the crimson accent bar plus a title. This
  is the 10-foot-UI signpost; use it for every section, not `<h3>`.
- **`StatChip`** — header facts (endorsements, downloads, version, mod
  count, size) as pills rather than a dot-separated sentence, so they
  can be scanned rather than read.
- **`StackedThumb`** — a collection thumbnail with card layers fanned
  behind it. A collection is a *deck of mods*, and it should look like
  one at a glance. Use `fit="contain"` wherever the artwork is meant to
  be looked at (page headers); `cover` is only acceptable on small tiles
  where cropping is expected.

## Colour

Forge uses the **Core palette**, the one shared by every plugin that sits
under Core, so it reads as part of the same set. Every value lives in
`src/palette.ts`; nothing else in `src/` writes a colour literal
(`tests/forge.test.mjs` fails on one). `forgeRules.ts` keeps copies of
four tokens because it compiles alone for its node tests, and the same
test checks they still match.

| Token | Value | Use |
|---|---|---|
| `BLACK` | `#000000` | the page ground (`PAGE_SCROLLER`), AMOLED. Never a grey panel background |
| `GUNMETAL` | `#1A1D21` | surfaces: rows, cards, chips, unselected buttons |
| `GUNMETAL_RAISED` | `#2A2F36` | nested surfaces, borders, the focused surface |
| `STEEL` | `#C9D1D9` | secondary text, icons, outlines, links; also "neutral / info" |
| `STEEL_MUTED` | `#9AA4AE` | hint text |
| `WHITE` / `TEXT` | `#FFFFFF` / `#E6EAEE` | primary text |
| `CRIMSON` | `#E0314A` | Core's crimson since Mark IV (was `#D7263D`; Forge 1.22.8), the same as Core's plugin kit: the one accent: selected, active, progress, the primary action, AND errors, conflicts, the anti-cheat lock |
| `CRIMSON_TEXT` | `#EA5A68` | crimson as words (see Contrast) |
| `GREEN` | `#6FA37F` | installed, enabled, up to date, endorsed, saved |
| `AMBER` | `#C98B4A` | update available, pending, needs installing, partial, "worth knowing" |

Small translucent white lifts (`alpha(WHITE, 0.05)` and similar) are
allowed for hairlines and row lifts over black; they add no hue. Mod
thumbnails and Nexus artwork are never tinted.

**What each colour means:**

- **Crimson** is the only accent. If something is crimson it is either
  selected, the main action, happening right now, or a problem. The
  primary button is a crimson fill; progress is a crimson fill; the tab,
  chip or toggle that is on is crimson with white text. Errors, script
  and file conflicts, mods left out because they break the game, and the
  anti-cheat lock are crimson too. `WarningBox` takes `tone="error"` for
  failures and refusals.
- **Amber** is "needs something from you, or later": an update is
  waiting, a required mod still needs installing, a mod was switched off,
  a setup note from the author, the default `WarningBox`. It leans orange
  so it never reads as gold.
- **Green** is "done and fine".
- **Steel** is neutral: info notes, external links, labels, a source's
  name (GameBanana's own yellow is not used: third-party brand colours
  are not UI accents).
- **Gold and yellow are gone.** No `#ffc83c`, no Nexus orange, no blue.

**Focus:** Core's one focus standard (Core 3.4.10; `src/coreFocus.ts`, which
reads Core's published values and keeps the same ones as defaults). Rows and
cards: the grey `#4B545D` fill and a 3px crimson `#E0314A` bar inside the left
edge. Buttons, chips, pills and tabs: the same fill and a 3px crimson line along
the bottom, clear of the corners. The primary button keeps its crimson fill and
takes a white line. Art takes a crimson ring after a black gap. The bar and the
line are background layers, never an inset shadow (which bent into a crescent on
rounded buttons); nothing lifts or grows. No glow, no haze, no gradient backgrounds; a dark scrim over
artwork (the page backdrop, the collection card) is the only gradient,
and it is black.

**Contrast:** text on gunmetal is at least 4.5:1. Plain `CRIMSON` is
only 4.2:1 on black and 3.4:1 on gunmetal, so crimson words use
`CRIMSON_TEXT` (5.0:1 on gunmetal); fills, bars, dots and borders keep
`CRIMSON`. White on a crimson fill is 4.9:1. Green and amber are 5.8:1
on gunmetal as text, but white text on them is not readable, so a green
or amber badge carries black text.

Progress is shown by **filling the control itself** left-to-right
(collection rows, the install hero, the QAM prefix-tool button) rather
than by a separate bar. One language for "this is working" everywhere.

### Forge surfaces

The Mods tab and card on Steam's game page and the tile dots sit on Steam's own
pages and use the same palette: black behind, crimson for accents and
anything that wants attention (an update, a lock, the restore offer), steel
for secondary text, gunmetal for surfaces. The crimson update dots on library tiles are an
approved design and stay crimson even though "update available" is amber
elsewhere. Focus follows Core's standard (above). See [forge.md](forge.md).

**One layout on both pages (anygame.80).** The Mods tab and card look the
same on a Steam game page and on The Collector's ROM page: both render the
pieces in `src/ModsLook.tsx` and nothing styled by hand. Sizes are tokens in
`forgeRules.ts` (`MODS_TEXT`, `MODS_LOOK`, `CARD_FACE`), measured from Core UI
snapshots of a Steam game page at the TV's 1348 px viewport.

| Part | Rule |
|---|---|
| Page | the page's own AMOLED black (and Core's stars); since 1.22.4 (Core 3.4.19, W19 parity spec) the **tab has no panes**: everything sits on the starfield |
| Heading | one Title Case heading on both pages, *Mods & Enhancements* (`MODS_TAB_HEADING`, class `forge-title`), 18px/500 white; no accent bar. Under it one line: the installed count and the status. Since 1.22.5 it is the top block (`forge-top`), with the tab's actions on the right, the one primary first (*Browse mods*, or *Set up...*) |
| Kicker | `forge-kicker`: 12px/700 grey caps over each group, *ENHANCEMENTS* and *LIBRARY* (`forge-section` holds a kicker and its rows) |
| Wide row | `forge-row forge-navrow`: nothing at rest, 40 px tall, the title white and a grey hint after it (*HD Texture Packs · Browse…*); focus is the grey plate `#4B545D` and the crimson `#E0314A` bar, the text starting clear of the bar in its own gutter (`ROW_GUTTER_PX`). The mod switch rows use the same gutter |
| Pane | `forge-pane` (gunmetal, Core's float radius) is kept for anything that still wants a box; neither tab uses it since 1.22.4 |
| Label | 12px/700 uppercase, 0.5px tracking, hint `#9AA4AE` (Steam's tab titles and LAST PLAYED) |
| Text | 16px steel `#C9D1D9`, one line with an ellipsis; secondary lines hint |
| Button | since 1.22.5 Core's Play gunmetal `#23282E` at rest (`GUNMETAL_CONTROL`), Core's control radius, 40 px tall, 16px steel text, one line; the primary the same gunmetal with white 600 text (crimson only on focus). Equal buttons sit in a grid that fits the pane |
| Button focus | Core's `under` form: the grey fill, white text, and since 1.22.4 a short 28 x 3 px crimson line, centred, 4 px up inside the button (`COMPACT_LINE_PX`); the primary turns flat Core crimson `#E0314A` with a white line, like Core's Play (1.22.5). A row (a mod's switch, a wide row) takes the `row` form |
| Chip | Core's small radius, 12px/700 uppercase; *N updates* is crimson with white text |
| Row (1.22.5) | `forge-item`: straight on the starfield, a 1 px hairline (white at 8 %) between two, 48 px tall, text in the bar's gutter. A switchable mod or patch is a `ToggleRow` (one focus stop: name, version · state, Steam's toggle on the right; A switches) |
| Toggle (1.22.5) | `Pill`: Steam's own toggle classes, so Steam's pill shape and knob; Core's colours (on `#E0314A` track, white knob; off `#2A2F36`, knob `#D6DCE4`); colours only, no focus of its own |
| Card | Core's card style (Core's How long to beat card): gunmetal, `var(--core-radius-float, 10px)` (the only rounded thing: it floats), 22 x 24 px padding, at most 440 px wide among Steam's sections; 13px/600 uppercase hint label at 0.14em, a 30px/600 white count, a 16px status line that wraps to two lines, and the **X Mods** prompt on its own line, right-aligned. In The Collector's card slot it fills the slot (covering its 4 px padding), its lines from the top: 24 px top padding (the label's 22 px line starts 20 px below the slot, as The Collector's card titles), 22 px sides, 14 px bottom, the prompt at the foot; the slot is at least 164 px tall and the row decides its height, never its text |
| Card focus | Core's `row` form: the grey fill and a 3 px crimson bar on the left; never a ring or a lift |
| Empty tab | with nothing installed, the line under the heading reads *No mods yet* and the status (*Not set up yet*) |
| Main tab text | never the plugin's name, the emulator (*PCSX2*), the server (*RomM*), a folder, a path, a file name or an extension, or raw error text (`MAIN_TAB_BANNED` / `mainTabSafe`); those are behind the ROM tab's **Details** row (`showDetailsSheet`) or a modal |

**Status colours on the game page** (the user's call, anygame.81): crimson
only for attention (errors, conflicts, problems, the anti-cheat lock;
`CRIMSON_TEXT` as words, `CRIMSON` as a fill); Core's success green
`#6FA37F` (`CORE.ok` in Core's `corePalette.ts`) for success (*Up to date*,
*Ready* (the card: *Ready · PCSX2*), *Load order OK*, an installed OptiScaler); warnings grey
(the hint colour: *Updates waiting*, a setting that is off or cannot be read,
the crash offer, the cheat warning); neutral text steel. **Never amber on the
Mods tab or card.** The *N updates* chip stays crimson. `toneRole` in
`forgeRules.ts` maps a tone to its role and `ROLE_COLOR` in `ModsLook.tsx` to
its colour, so changing a role's colour is one line.

**Nothing past the screen's edge:** the tab's root is as wide as its column
and never wider (`min-width: 0` all the way down), a row's buttons wrap onto
a second row instead of pushing the row out, a group of equal buttons is a
grid that fits the pane (as many 200 px columns as fit), and a message that
can be long (a failure, a reason something is not offered) is wrapped to at
most three lines and shortened to one plain sentence (`plainError`): the full
text, with its paths and codec names, is behind a **Details** button. Forge's own full-screen pages keep the
amber rule above.

### Settings page on Core's kit (1.22.8)

Forge's Settings tab sits on Core's design brief (Option B): no boxes around
the groups, each group a small uppercase heading and a one-line hint, its
rows straight on the starfield. The switches, the one button row (*Remove
Modded collection*), the headings and the cautions are drawn with Core's
plugin kit when Core publishes it (`window.__eternalKit`, version 1; Core's
docs/eternal/PLUGIN-KIT.md): the kit's Toggle (Core's crimson switch, never
Steam's blue), Row, Section and Hint, with the kit's stylesheet put on the
page once (`KitStyle`). `src/kitAccess.ts` reads the kit (version 1 only,
each member behind `has`, nothing throws; tested by `pnpm run test:kit`) and
`src/KitParts.tsx` draws the rows. Without the kit (Forge without Core, an
older Core) the same parts fall back to Steam's ToggleField and ButtonItem,
which Core's Quick Access styles restyle, and a heading and hint of Forge's
own in the same sizes. Cautions are a status line in crimson words, not an
amber strip. A toast from the page goes through Core's toaster when the kit
offers one (`kitToast`), else Decky's.

## Gamepad first

- Anything interactive is a `Focusable` or `DialogButton`; focus order
  follows visual order.
- Focus lands on the page's main action on mount, not on the first
  focusable in the DOM.
- Never move focus while the on-screen keyboard is up - it dismisses it.
