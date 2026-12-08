// Forge's Quick Access panel in Core's Option B look (Core 3.4.24 joint list
// P2 #15; tour 3.4.23 capture 93-qam-decky-forge): rows straight on the
// starfield, as Assemble, Awesome Mix and The Collector draw theirs, instead of
// a stack of grey Steam button boxes.
//
//   Row: a button alone in its row (Updates, Downloads, the installed-mods
//     disclosure, Plugin Settings, Sign out, Report a problem, every ButtonItem):
//     transparent, text from the left, a 1px hairline under it; focused, Core's
//     row form (the #4B545D plate and the 3px crimson bar inside the left edge),
//     the hairline hidden.
//   Compact: a button beside others in a row: transparent, Core's short line
//     underneath when focused.
//   Primary (Open Mod Browser and the other PRIMARY_BUTTON_CLASS calls to
//     action): gunmetal #23282E at rest, flat crimson with the white short line
//     focused, as Core's primary buttons.
//   Left alone: dropdowns (they need their box to read as a picker), the
//     Downloads progress fill and a running install's sweep (their fills are
//     the information), and anything outside the panel.
//
// Core's Quick Access stylesheet paints every DialogButton in a plugin's panel
// with !important (Eternal Core coreUiStyles.ts qamRowCss, html-rooted), so
// each rule here repeats the root class four times under `html` and is
// !important; focus rules carry the focus pseudo-classes on top, so they win
// over rest. Imports only coreFocus.ts and palette.ts, so node tests compile it.

import { COMPACT_LINE_PX, DEFAULT_FOCUS, focusCss, primaryFocusCss } from "./coreFocus";
import { FOCUS_BAR, GUNMETAL_CONTROL, STEEL, WHITE, alpha } from "./palette";

export const QAM_ROOT_CLASS = "forge-qam";
export const QAM_LOOK = {
  /** The Option B hairline: white at 8 %, as the Mods tab's rows (forgeRules MODS_LOOK hairlineAlpha). */
  hairline: alpha(WHITE, 0.08),
  rowMinPx: 40,
  radiusPx: 9,
  primaryRest: GUNMETAL_CONTROL,
} as const;

/** Classes whose own look is kept: the primary button is restyled separately below. */
const KEEP = ["nexus-mods-primary-btn", "nexus-dl-fill", "nexus-mods-busy-btn", "DialogDropDown"];

export function qamLookCss(): string {
  const scope = `html ${`.${QAM_ROOT_CLASS}`.repeat(4)}`;
  const keep = KEEP.map((c) => `:not(.${c})`).join("");
  const button = `${scope} .DialogButton${keep}`;
  // :only-of-type, not :only-child: several rows put their <style> beside the button (DownloadsButton).
  const row = `${button}:only-of-type`;
  const compact = `${button}:not(:only-of-type)`;
  const primary = `${scope} .DialogButton.nexus-mods-primary-btn`;
  const focus = ":is(.gpfocus,.gpfocuswithin,:focus-visible,:hover)";
  const L = QAM_LOOK;
  const flat = [
    "background-color: transparent",
    "background-image: none",
    "box-shadow: none",
    "outline: none",
    "filter: none",
    "transform: none",
    "text-shadow: none",
    `color: ${STEEL}`,
    `border-radius: ${L.radiusPx}px`,
  ];
  const imp = (decls: string[]) => decls.map((d) => `${d} !important`).join("; ");
  return [
    `${row} { ${imp([
      ...flat,
      "border: 0",
      `border-bottom: 1px solid ${L.hairline}`,
      "display: flex",
      "align-items: center",
      "justify-content: flex-start",
      "text-align: left",
      `min-height: ${L.rowMinPx}px`,
      "padding: 8px 12px 8px 16px",
      "box-sizing: border-box",
    ])}; }`,
    `${row}${focus} { ${focusCss("row", DEFAULT_FOCUS)}; border-bottom-color: transparent !important; }`,
    `${compact} { ${imp([...flat, "border: 0"])}; }`,
    `${compact}${focus} { ${focusCss("under", DEFAULT_FOCUS, { lineWidthPx: COMPACT_LINE_PX })}; }`,
    `${scope} .DialogButton${keep}${focus} * { color: ${WHITE} !important; }`,
    `${primary} { ${imp([`background-color: ${L.primaryRest}`, "background-image: none", `color: ${WHITE}`, "box-shadow: none", "outline: none", "border: 0", `border-radius: ${L.radiusPx}px`])}; }`,
    `${primary}${focus} { ${primaryFocusCss(FOCUS_BAR, DEFAULT_FOCUS, COMPACT_LINE_PX)}; }`,
  ].join("\n");
}
