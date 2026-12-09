// The Mods tab's and card's look: ONE layout for Steam game pages (the tab in
// Steam's tabbed page, the card among Steam's section cards) and The
// Collector's ROM pages (the tab and card registered through
// window.__eternalGamePage). Both pages render these pieces and nothing
// styled by hand, so a Steam game and a ROM look the same (anygame.80).
//
// Core's palette and sizes: AMOLED black behind (the page's own, with Core's
// stars), gunmetal panes, raised buttons, steel text, hint for secondary
// text, crimson for the accent and for anything that wants attention.
// Corners follow Core's corner rule (Core 3.4.6, the radius tokens Core
// publishes on the page): panes and the card take the float radius
// (var(--core-radius-float), 8 px on Core), buttons and rows the control radius
// (var(--core-r-control), 9 px), chips the small one (var(--core-r-small),
// 4 px). 1.22.2 (Vonn's TV review: "boxes half square, half round"): panes and
// buttons were square beside Core's rounded cards on the same page. Focus is
// Core's one focus standard (coreFocus.ts): buttons and chips take the line
// underneath, rows and the card the bar on the left, a primary button keeps its
// crimson and takes a white line. No lift. 1.22.3: the bar was an inset
// box-shadow, which bent into a crescent on the rounded buttons.
//
// 1.22.4 (Core 3.4.19, W19 game-view parity spec): the TAB has no panes. Both
// pages put one Title Case heading ("Mods & Enhancements") straight on the
// starfield, then grey-caps kickers (ENHANCEMENTS, LIBRARY) over the rows. Wide
// rows (NavRow, the mod rows) take the grey plate and the crimson bar in a
// gutter of their own; compact buttons a 28 x 3 px line underneath, inside the
// button. Plumbing (folders, emulator names, file names, errors) is behind a
// Details row (DetailsSheet). Pane stays for anything that still wants one.
//
// 1.22.5 (Core 3.4.23 queue AC3 / AC4, Option B): the top block (ModsHeader)
// holds the installed mods count and the tab's one primary action (Browse
// mods, or Set up...); below it every row sits straight on the starfield with
// a thin hairline between two (ITEM), nothing boxed and no grey slab. A mod or
// a built-in patch is a ToggleRow with Steam's toggle (Pill) in Core's colours.
// Compact buttons rest in Core's Play gunmetal (#23282E); a primary turns flat
// Core crimson with the short white line only while focused. Every button and
// row carries an inline background, so The Collector's generic ROM-page button
// rule (which painted 1.22.4's rows as raised slabs) leaves them alone.
//
// Core publishes no card or text tokens (window[Symbol.for("core.gameView")]
// carries the play bar's layout only); the float radius is read from its CSS
// variable, everything else is the measured default in forgeRules.ts.
import { ButtonItem, DialogButton, Focusable, ModalRoot, gamepadDialogClasses, showModal } from "@decky/ui";
import type { CSSProperties, ReactNode } from "react";

import { CARD_FACE, MODS_LOOK, MODS_TAB_HEADING, MODS_TEXT, ToneRole, plainError, updatesChip } from "./forgeRules";
import {
  CRIMSON,
  CRIMSON_TEXT,
  FOCUS_BAR,
  GREEN,
  GUNMETAL,
  GUNMETAL_CONTROL,
  GUNMETAL_RAISED,
  STEEL,
  STEEL_MUTED,
  TOGGLE_OFF_KNOB,
  WHITE,
  alpha,
} from "./palette";
import { COMPACT_LINE_PX, currentFocusStyle, focusCss, primaryFocusCss } from "./coreFocus";
import { FORGE_CARD_ID } from "./collectorBridge";

export const MODS_ROOT = "forge-mods";
export const PANE = "forge-pane";
export const HEADING = "forge-heading";
export const LABEL = "forge-label";
export const TEXT = "forge-text";
export const BTN = "forge-btn";
export const ROW = "forge-row";
export const CHIP = "forge-chip";
export const CARD = "forge-card";
export const GRID = "forge-grid";
export const ACTIONS = "forge-actions";
export const WRAP = "forge-wrap";
/** The Steam card's wrapper among Steam's section cards. */
export const CARD_WRAP = "forge-ov";
/** 1.22.4: the tab's heading, its kickers, a kicker's group, a wide row. */
export const TITLE = "forge-title";
export const KICKER = "forge-kicker";
export const SECTION = "forge-section";
export const NAVROW = "forge-navrow";
/** 1.22.5 (Option B, Core 3.4.23 queue AC3 / AC4): the top block (count and
 * the primary action), one row on the page (a hairline between two), a line's
 * title, a mod row that switches, and its pill. */
export const TOP = "forge-top";
export const ITEM = "forge-item";
export const LINE = "forge-line";
export const LINE_TITLE = "forge-line-title";
export const TOGGLEROW = "forge-togglerow";
export const PILL = "forge-pill";

/** Status as a colour: attention is crimson (as words, CRIMSON_TEXT), success
 * Core's success green, warnings and hints the hint grey, neutral steel. */
export const ROLE_COLOR: Record<ToneRole, string> = {
  attention: CRIMSON_TEXT,
  success: GREEN,
  warning: STEEL_MUTED,
  neutral: STEEL,
  hint: STEEL_MUTED,
};

const L = MODS_LOOK;
const C = CARD_FACE;
const FLOAT = "var(--core-radius-float, 8px)";
const CONTROL = "var(--core-r-control, 9px)";
const SMALL = "var(--core-r-small, 4px)";
const FOCUS = (sel: string) => `${sel}.gpfocus, ${sel}.gpfocuswithin, ${sel}:hover, ${sel}:focus-visible`;
const F = currentFocusStyle();
const FOCUS_ROW = focusCss("row", F);
const FOCUS_UNDER = focusCss("under", F, { lineWidthPx: COMPACT_LINE_PX });
/** 1.22.5: a primary button is flat Core crimson only while focused (Core's
 * Play: #E0314A, the short white line), gunmetal like the rest at rest. */
const FOCUS_PRIMARY = primaryFocusCss(F.bar, F, COMPACT_LINE_PX);
/** A wide row's text starts clear of the focus bar: the bar's inset and width,
 * then a gap, so the bar sits in a gutter of its own. */
export const ROW_GUTTER_PX = F.row.insetPx + F.row.barWidthPx + 12;
/** The Option B hairline between two rows (white, no hue). */
const HAIRLINE = alpha(WHITE, L.hairlineAlpha);
/** Rows and buttons never animate into their colours (no flash on mount, none
 * on focus): Steam's DialogButton transition is cleared. */
const STILL = "transition: none !important; animation: none !important;";

export const MODS_CSS = `
.${MODS_ROOT} { display: flex; flex-direction: column; gap: ${L.gapPx}px; color: ${STEEL}; font-size: ${MODS_TEXT.value}px; line-height: 1.3; box-sizing: border-box; width: 100%; max-width: 100%; min-width: 0; overflow-x: clip; }
.${MODS_ROOT} * { min-width: 0; box-sizing: border-box; }
.${MODS_ROOT} .Panel.gpfocuswithin:not(.${PANE}):not(.${BTN}):not(.${ROW}) { background: transparent !important; }
.${MODS_ROOT} .${PANE}, .${MODS_ROOT} .${PANE}.gpfocuswithin { display: flex; flex-direction: column; gap: ${L.gapPx}px; background: ${GUNMETAL} !important; border-radius: ${FLOAT} !important; padding: ${L.panePadYPx}px ${L.panePadXPx}px; max-width: 100%; }
.${GRID} { display: grid; grid-template-columns: repeat(auto-fit, minmax(${L.gridMinPx}px, 1fr)); gap: ${L.gapPx}px; }
.${GRID} > .${BTN} { width: 100% !important; }
.${ACTIONS} { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: ${L.gapPx}px; flex: 0 1 auto; max-width: 60%; }
.${WRAP} { white-space: normal; overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
.${HEADING} { font-size: ${MODS_TEXT.heading}px; font-weight: 500; color: ${WHITE}; line-height: 1.3; }
.${LABEL} { font-size: ${MODS_TEXT.label}px; font-weight: 700; letter-spacing: ${L.labelTrackingPx}px; text-transform: uppercase; color: ${STEEL_MUTED}; line-height: 24px; }
.${TEXT} { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; font-size: ${MODS_TEXT.value}px; }
.${BTN}, .${ROW} {
  color: ${STEEL} !important;
  border: none !important;
  border-radius: ${CONTROL} !important;
  box-shadow: none !important;
  outline: none !important;
  min-width: 0 !important;
  ${STILL} font-size: ${MODS_TEXT.value}px !important;
}
.${BTN} {
  background: ${GUNMETAL_CONTROL} !important;
  height: ${L.buttonHeightPx}px !important;
  padding: 0 ${L.buttonPadXPx}px !important;
  line-height: 1 !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  width: auto;
}
.${ROW} { background: transparent !important; }
${FOCUS(`.${BTN}`)} { ${FOCUS_UNDER}; }
${FOCUS(`.${ROW}`)} { ${FOCUS_ROW}; }
.${BTN}.forge-primary { background: ${GUNMETAL_CONTROL} !important; color: ${WHITE} !important; font-weight: 600; }
${FOCUS(`.${BTN}.forge-primary`)} { ${FOCUS_PRIMARY}; }
.${BTN}:disabled, .${BTN}.Disabled, .${ROW}:disabled, .${ROW}.Disabled { opacity: 0.45; }
.${CHIP} {
  display: inline-flex; align-items: center; height: 24px; padding: 0 8px; border-radius: ${SMALL}; flex: 0 0 auto; white-space: nowrap;
  font-size: ${MODS_TEXT.label}px; font-weight: 700; letter-spacing: ${L.labelTrackingPx}px; text-transform: uppercase;
  background: ${GUNMETAL_RAISED};
}
.${CHIP}.forge-chip-attention { background: ${CRIMSON}; color: ${WHITE}; }
`;

/** The card's rules, unchanged by 1.22.5 (the tab's rows are below). */
const CARD_CSS = `
.${CARD_WRAP} { width: 100%; box-sizing: border-box; margin-bottom: 16px; }
.${CARD} {
  position: relative;
  display: flex !important;
  flex-direction: column;
  justify-content: center;
  align-items: stretch;
  gap: 6px;
  box-sizing: border-box;
  width: min(${C.maxWidthPx}px, 100%) !important;
  min-width: 0 !important;
  padding: ${C.padYPx}px ${C.padXPx}px !important;
  background: ${GUNMETAL} !important;
  border: none !important;
  border-radius: ${FLOAT} !important;
  box-shadow: none !important;
  outline: none !important;
  color: ${STEEL} !important;
  font-size: ${C.note}px !important;
  text-align: left !important;
}
.${CARD} > * { text-align: left; }
${FOCUS(`.${CARD}`)} { ${FOCUS_ROW}; }
/* 1.22.7 (Core 3.4.25 AF1: no relational has-selector in any injected stylesheet; they cost Steam's Library long tasks): the slot is
   found by the extension id The Collector writes on it (data-extension-id), not by the card inside it. */
.romm-ext-card[data-extension-id="${FORGE_CARD_ID}"] { display: flex; flex-direction: column; box-sizing: border-box; min-height: ${C.slotMinHeightPx}px; }
/* 1.22.2 (Core 3.4.9 tour 24: a lighter square-cornered box inside The
   Collector's rounded slot, inset 4 px at the top, left and bottom and cut off at
   the right): The Collector paints every Decky button on its ROM page raised
   with the control radius (.romm-core-page button.DialogButton:not([class*="romm-"]),
   four classes, !important), and Steam's DialogButton layout zeroes the margin,
   so the card kept neither its gunmetal, its corner nor the negative margin
   that makes it cover the slot. The card in the slot is the slot: same fill,
   same corner, edge to edge. ${CARD} is written twice to outrank the generic rule. */
.romm-core-page .romm-ext-card > button.${CARD}.${CARD}.DialogButton,
.romm-ext-card > .${CARD}.${CARD} {
  flex: 1 1 auto;
  width: calc(100% + ${2 * C.slotInsetPx}px) !important;
  min-height: 0;
  margin: -${C.slotInsetPx}px !important;
  padding: ${C.slotPadTopPx}px ${C.slotPadXPx}px ${C.slotPadYPx}px !important;
  justify-content: flex-start !important;
  gap: ${C.slotGapPx}px;
  contain: size;
  overflow: hidden;
  background: ${GUNMETAL} !important;
  border-radius: inherit !important;
}
${FOCUS(`.romm-core-page .romm-ext-card > button.${CARD}.${CARD}.DialogButton`)}, ${FOCUS(`.romm-ext-card > .${CARD}.${CARD}`)} { ${FOCUS_ROW}; }
/* 1.22.3 (Core 3.4.11 tour 25): the card's lines start where The Collector's
   own cards start theirs (the first line 20 px below the slot's top, a 22 px
   line), so "MODS" and "SAVE SYNC" sit at one height; the prompt keeps the foot. */
.romm-ext-card > .${CARD}.${CARD} .forge-card-label { line-height: ${C.slotLabelLinePx}px; }
.romm-ext-card > .${CARD}.${CARD} .forge-card-prompt { margin-top: auto; }
.${CARD} .forge-card-label { font-size: ${C.label}px; font-weight: 600; letter-spacing: ${C.labelTrackingEm}em; text-transform: uppercase; color: ${STEEL_MUTED}; }
.${CARD} .forge-card-value { font-size: ${C.value}px; font-weight: 600; color: ${WHITE}; line-height: 1; flex: 0 0 auto; }
.${CARD} .forge-card-status { white-space: normal; overflow-wrap: anywhere; line-height: 1.2; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: ${C.statusLines}; overflow: hidden; }
.${CARD} .forge-card-prompt { display: flex; justify-content: flex-end; }
`;

/** The tab (1.22.5, Option B): the top block, then rows straight on the
 * starfield, a thin hairline between two, every text starting in the gutter
 * clear of the focus bar. Nothing is boxed at rest; a wide row's focus is the
 * grey plate and the crimson bar, a compact button's the short line. */
const TAB_CSS = `
.${TITLE} { font-size: ${MODS_TEXT.heading}px; font-weight: 500; color: ${WHITE}; line-height: 1.3; }
.${TOP} { display: flex; align-items: center; gap: 16px; min-width: 0; padding: 0 0 ${L.gapPx}px ${ROW_GUTTER_PX}px; }
.${TOP} .forge-top-text { display: flex; flex-direction: column; gap: 2px; flex: 1 1 auto; min-width: 0; }
.${TOP} .forge-top-count { color: ${WHITE}; flex: 0 0 auto; }
.${TOP} .forge-top-actions { display: flex; gap: ${L.gapPx}px; flex: 0 0 auto; }
.${SECTION} { display: flex; flex-direction: column; gap: 0; }
.${KICKER} { font-size: ${MODS_TEXT.label}px; font-weight: 700; letter-spacing: ${L.labelTrackingPx}px; text-transform: uppercase; color: ${STEEL_MUTED}; line-height: 24px; margin-top: ${L.gapPx}px; padding-left: ${ROW_GUTTER_PX}px; }
.${ITEM} + .${ITEM} { border-top: 1px solid ${HAIRLINE}; }
.${LINE} { display: flex; align-items: center; gap: ${L.gapPx}px; min-height: ${L.rowHeightPx}px; padding: 4px 0 4px ${ROW_GUTTER_PX}px; }
.${LINE} .${LINE_TITLE} { color: ${WHITE}; flex: 0 0 ${L.titleColumnPx}px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.forge-toggleitem { display: flex; align-items: center; gap: ${L.gapPx}px; }
.forge-toggleitem > .${ACTIONS} { padding: 4px 0; }
.${ROW}.${NAVROW}, .${ROW}.${TOGGLEROW} {
  display: flex !important; align-items: center; gap: 12px;
  width: 100% !important; height: ${L.rowHeightPx}px !important;
  padding: 0 ${L.buttonPadXPx}px 0 ${ROW_GUTTER_PX}px !important;
  background: transparent !important; text-align: left !important;
}
.${ROW}.${TOGGLEROW} { flex: 1 1 auto; }
${FOCUS(`.${ROW}.${NAVROW}`)}, ${FOCUS(`.${ROW}.${TOGGLEROW}`)} { ${FOCUS_ROW}; }
.${NAVROW} .forge-navrow-title, .${TOGGLEROW} .forge-row-name { color: ${WHITE}; flex: 0 1 auto; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.${NAVROW} .forge-navrow-hint, .${TOGGLEROW} .forge-row-meta { color: ${STEEL_MUTED}; flex: 1 1 auto; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.${NAVROW} .forge-navrow-meta, .${TOGGLEROW} .forge-row-state { color: ${STEEL_MUTED}; flex: 0 0 auto; }
.forge-note { padding-left: ${ROW_GUTTER_PX}px; }
.forge-empty-title { font-size: ${MODS_TEXT.heading}px; font-weight: 500; color: ${WHITE}; line-height: 1.3; }
`;

/** The pill (1.22.5): Steam's own toggle, by Steam's class names (its shape,
 * size and knob geometry), coloured as Core colours every toggle (CORE_TOGGLE:
 * on, a crimson track and a white knob; off, the raised gunmetal track and a
 * platinum knob). Only colours are written, as Core's rule does, so Core's
 * rule and this one agree; this one is there for a page Core has not reached.
 * Without Steam's class names (never seen) the pill draws its own geometry. */
const T = (gamepadDialogClasses ?? {}) as Partial<Record<"Toggle" | "ToggleRail" | "ToggleSwitch" | "On", string>>;
const STEAM_PILL = Boolean(T.Toggle && T.ToggleRail && T.ToggleSwitch && T.On);

function pillCss(): string {
  const p = `.${MODS_ROOT} .${PILL}`;
  const base = `${p} { flex: 0 0 auto; pointer-events: none; }`;
  if (STEAM_PILL) {
    return `${base}
${p} .${T.ToggleRail} { background-color: ${GUNMETAL_RAISED} !important; background-image: none !important; box-shadow: none !important; }
${p} .${T.ToggleSwitch} { background-color: ${TOGGLE_OFF_KNOB} !important; background-image: none !important; box-shadow: none !important; }
${p}.${T.On} .${T.ToggleRail} { background-color: ${FOCUS_BAR} !important; border-color: ${FOCUS_BAR} !important; }
${p}.${T.On} .${T.ToggleRail}::before, ${p}.${T.On} .${T.ToggleRail}::after { background-color: transparent !important; background-image: none !important; box-shadow: none !important; }
${p}.${T.On} .${T.ToggleSwitch} { background-color: ${WHITE} !important; }
${p}, ${p}.${T.Toggle} { background-color: transparent !important; box-shadow: none !important; outline: none !important; }`;
  }
  return `${base}
${p} { position: relative; display: inline-block; width: 40px; height: 20px; }
${p} .forge-pill-rail { position: absolute; inset: 0; border-radius: 10px; background-color: ${GUNMETAL_RAISED}; }
${p} .forge-pill-knob { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background-color: ${TOGGLE_OFF_KNOB}; }
${p}.forge-pill-on .forge-pill-rail { background-color: ${FOCUS_BAR}; }
${p}.forge-pill-on .forge-pill-knob { left: 22px; background-color: ${WHITE}; }`;
}

/** The stylesheet, once per tab or card (React dedupes nothing here, but the
 * rules are identical, so a second copy changes nothing). */
export function ModsStyle() {
  return <style>{MODS_CSS + CARD_CSS + TAB_CSS + pillCss()}</style>;
}

/** The tab's root: a column of rows on the page's own black (and Core's
 * stars). It adds no band or offset of its own: Core keeps the tab's content
 * below the tab row. */
export function ModsRoot({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Focusable className={`${MODS_ROOT}${className ? ` ${className}` : ""}`} flow-children="column">
      <ModsStyle />
      {children}
    </Focusable>
  );
}

/** One square gunmetal pane, with an optional heading. */
export function Pane({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <Focusable className={PANE} flow-children="column">
      {title ? <div className={HEADING}>{title}</div> : null}
      {children}
    </Focusable>
  );
}

/** A one-line text in a status colour (steel unless told). */
export function TextLine({ children, color = STEEL }: { children: ReactNode; color?: string }) {
  return (
    <div className={TEXT} style={{ color }}>
      {children}
    </div>
  );
}

/** One Option B row: its title in white, a one-line text, then its compact
 * buttons on the right (1.22.5: Upscaling, Saves, Load order, the lock). */
export function Line({ label, text, color, children }: { label?: string; text?: ReactNode; color?: string; children?: ReactNode }) {
  return (
    <Focusable className={`${ITEM} ${LINE}`} flow-children="row">
      {label ? <span className={LINE_TITLE}>{label}</span> : null}
      <span className={TEXT} style={{ color: color ?? STEEL, flex: "1 1 auto" }}>
        {text}
      </span>
      {children ? <Actions>{children}</Actions> : null}
    </Focusable>
  );
}

/** A line's buttons: on the right, wrapping onto a second row rather than
 * pushing the line past the pane. */
export function Actions({ children }: { children: ReactNode }) {
  return (
    <Focusable className={ACTIONS}>
      {children}
    </Focusable>
  );
}

/** A message that may be long (a failure, an explanation): wrapped (at most
 * three lines), shortened to one plain sentence; the full text is behind
 * Details. Never runs past the pane. */
export function StatusText({ text, prefix, color = STEEL, title = "Details" }: { text: string; prefix?: string; color?: string; title?: string }) {
  const p = plainError(text);
  if (!p.text) return null;
  return (
    <Focusable flow-children="row" style={{ display: "flex", alignItems: "center", gap: `${L.gapPx}px` }}>
      <div className={WRAP} style={{ color, flex: "1 1 auto" }}>
        {prefix ? `${prefix}: ` : ""}
        {p.text}
      </div>
      {p.detail ? (
        <Btn onClick={() => showDetails(title, p.detail ?? "")}>Details</Btn>
      ) : null}
    </Focusable>
  );
}

/** A longer note, wrapped (never cut at the screen's edge). */
export function Note({ children, color = STEEL_MUTED }: { children: ReactNode; color?: string }) {
  return (
    <div className="forge-note" style={{ color, whiteSpace: "normal", overflowWrap: "anywhere" }}>
      {children}
    </div>
  );
}

function DetailsModal({ title, body, closeModal }: { title: string; body: string; closeModal?: () => void }) {
  return (
    <ModalRoot closeModal={closeModal}>
      <div style={{ color: WHITE, fontSize: `${MODS_TEXT.heading}px`, fontWeight: 500, marginBottom: "8px" }}>{title}</div>
      <div style={{ color: STEEL, whiteSpace: "pre-wrap", overflowWrap: "anywhere", marginBottom: "12px" }}>{body}</div>
      <ButtonItem layout="below" onClick={() => closeModal?.()}>
        Close
      </ButtonItem>
    </ModalRoot>
  );
}

/** The full text of a shortened message. */
export function showDetails(title: string, body: string): void {
  showModal(<DetailsModal title={title} body={body} />);
}

/** An item with a name and a hint line under it, then its buttons: one
 * Option B row (1.22.5). */
export function ItemLine({ name, meta, children }: { name: ReactNode; meta?: ReactNode; children?: ReactNode }) {
  return (
    <Focusable className={`${ITEM} ${LINE}`} flow-children="row">
      <div style={{ flex: "1 1 auto", minWidth: 0 }}>
        <TextLine color={WHITE}>{name}</TextLine>
        {meta ? <TextLine color={STEEL_MUTED}>{meta}</TextLine> : null}
      </div>
      {children ? <Actions>{children}</Actions> : null}
    </Focusable>
  );
}

/** A grid of equal buttons that fits the pane's width: as many columns as
 * fit at MODS_LOOK.gridMinPx each, the rest on the next row. */
export function ButtonRow({ children }: { children: ReactNode }) {
  return (
    // No flow-children: the grid wraps, so the D-pad moves by position
    // (Steam's geometric navigation) rather than along one row.
    <Focusable className={GRID}>
      {children}
    </Focusable>
  );
}

export function Btn({
  onClick,
  children,
  primary,
  disabled,
  fill,
  style,
}: {
  onClick: () => void;
  children: ReactNode;
  primary?: boolean;
  disabled?: boolean;
  fill?: boolean;
  style?: CSSProperties;
}) {
  return (
    <DialogButton
      className={`${BTN}${primary ? " forge-primary" : ""}`}
      disabled={disabled}
      onClick={onClick}
      // The inline background keeps The Collector's generic ROM-page button
      // rule off it (it skips buttons that carry one); the stylesheet's
      // !important rules still decide the colours.
      style={{ background: GUNMETAL_CONTROL, width: "auto", flex: fill ? "1 1 0" : "0 0 auto", ...style }}
    >
      {children}
    </DialogButton>
  );
}

/** A small square label: crimson fill for attention, else a raised chip in
 * the role's colour. */
export function Chip({ text, role }: { text: string; role: ToneRole }) {
  return (
    <span className={`${CHIP}${role === "attention" ? " forge-chip-attention" : ""}`} style={role === "attention" ? undefined : { color: ROLE_COLOR[role] }}>
      {text}
    </span>
  );
}

/** "N updates": crimson, white text (4.9:1). */
export function UpdatesChip({ n }: { n: number }) {
  const text = updatesChip(n);
  return text ? <Chip text={text} role="attention" /> : null;
}

/** A controller prompt: the button's letter in a small round glyph and a
 * label (no keyboard or mouse hints anywhere). */
export function Prompt({ button, label }: { button: string; label: string }) {
  return (
    <span className={LABEL} style={{ display: "inline-flex", alignItems: "center", gap: "6px", flex: "0 0 auto" }}>
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "22px",
          height: "22px",
          borderRadius: "50%",
          background: GUNMETAL_RAISED,
          color: WHITE,
          letterSpacing: 0,
        }}
      >
        {button}
      </span>
      {label}
    </span>
  );
}

/** The tab's top block on both pages (1.22.5, Core 3.4.23 queue AC3 / AC4):
 * "Mods & Enhancements" with the updates chip and an aside (the ROM's
 * platform), under it the installed mods count and the status, and on the
 * right the tab's actions, the one primary first (Browse mods, or Set up... for
 * a game that is not set up). The status is one plain sentence; a longer one
 * keeps its Details. */
export function ModsHeader({
  counts,
  updates,
  aside,
  status,
  actions,
}: {
  counts: ReactNode;
  updates: number;
  aside?: ReactNode;
  status: { text: string; role: ToneRole };
  actions?: ReactNode;
}) {
  const same = typeof counts === "string" && counts === status.text;
  return (
    <Focusable className={TOP} flow-children="row">
      <div className="forge-top-text">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
          <span className={TITLE} style={{ flex: "0 1 auto" }}>
            {MODS_TAB_HEADING}
          </span>
          <UpdatesChip n={updates} />
          <span style={{ flex: "1 1 auto" }} />
          {aside ? <span className={LABEL}>{aside}</span> : null}
        </div>
        <Focusable flow-children="row" style={{ display: "flex", alignItems: "center", gap: `${L.gapPx}px`, minWidth: 0 }}>
          <span className={`${TEXT} forge-top-count`}>{counts}</span>
          {same || !status.text ? null : (
            <>
              <span style={{ color: STEEL_MUTED, flex: "0 0 auto" }}>·</span>
              <span style={{ flex: "1 1 auto", minWidth: 0 }}>
                <StatusText text={status.text} color={ROLE_COLOR[status.role]} />
              </span>
            </>
          )}
        </Focusable>
      </div>
      {actions ? (
        <Focusable className="forge-top-actions" flow-children="row">
          {actions}
        </Focusable>
      ) : null}
    </Focusable>
  );
}

/** A grey-caps kicker and the rows under it (INSTALLED, ENHANCEMENTS, LIBRARY). */
export function Section({ kicker, children }: { kicker: string; children: ReactNode }) {
  return (
    <Focusable className={SECTION} flow-children="column">
      <div className={KICKER}>{kicker}</div>
      {children}
    </Focusable>
  );
}

/** A wide row on the page (no box at rest): its title in white, a grey hint
 * after it ("· Browse…"), an optional count on the right. Focus is the grey
 * plate with the crimson bar in its own gutter. */
export function NavRow({ title, hint, meta, onClick, disabled }: { title: ReactNode; hint?: ReactNode; meta?: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <div className={ITEM}>
      <DialogButton className={`${ROW} ${NAVROW}`} disabled={disabled} onClick={onClick} style={{ background: "transparent" }}>
        <span className="forge-navrow-title">{title}</span>
        <span className="forge-navrow-hint">{hint ? <>· {hint}</> : null}</span>
        {meta !== undefined && meta !== null ? <span className="forge-navrow-meta">{meta}</span> : null}
      </DialogButton>
    </div>
  );
}

/** Steam's toggle as a picture inside a row (1.22.5): Steam's own classes, so
 * its pill shape, size and knob, in Core's colours. It takes no focus and no
 * press: the row it sits in is the one focus stop, and A on the row switches. */
export function Pill({ on }: { on: boolean }) {
  if (STEAM_PILL) {
    return (
      <span className={`${PILL} ${T.Toggle}${on ? ` ${T.On}` : ""}`} aria-hidden="true">
        <span className={T.ToggleRail} />
        <span className={T.ToggleSwitch} />
      </span>
    );
  }
  return (
    <span className={`${PILL}${on ? " forge-pill-on" : ""}`} aria-hidden="true">
      <span className="forge-pill-rail" />
      <span className="forge-pill-knob" />
    </span>
  );
}

/** One switchable thing as an Option B row (1.22.5): a mod on a Steam game, a
 * built-in patch or cheat on a ROM. The wide row is one focus stop (A
 * switches it; the plate and the bar on focus) holding the name, its version
 * and state, an optional chip and the pill; a thing that cannot be switched
 * shows its state instead of a pill. Compact buttons (Open, Update) sit to the
 * right, each a focus stop of its own. */
export function ToggleRow({
  name,
  meta,
  on,
  canSwitch = true,
  disabled,
  onToggle,
  chip,
  state,
  children,
}: {
  name: ReactNode;
  meta?: ReactNode;
  on: boolean;
  canSwitch?: boolean;
  disabled?: boolean;
  onToggle: () => void;
  chip?: ReactNode;
  state?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Focusable className={`${ITEM} forge-toggleitem`} flow-children="row">
      <DialogButton
        className={`${ROW} ${TOGGLEROW}`}
        disabled={disabled || !canSwitch}
        onClick={onToggle}
        style={{ background: "transparent" }}
      >
        <span className="forge-row-name">{name}</span>
        <span className="forge-row-meta">{meta}</span>
        {chip}
        {canSwitch ? <Pill on={on} /> : state ? <span className="forge-row-state">{state}</span> : null}
      </DialogButton>
      {children ? <Actions>{children}</Actions> : null}
    </Focusable>
  );
}

export interface DetailItem {
  label: string;
  text: string;
}

function DetailsSheetModal({
  title,
  items,
  actions,
  closeModal,
}: {
  title: string;
  items: DetailItem[];
  actions: { label: string; run: () => void }[];
  closeModal?: () => void;
}) {
  return (
    <ModalRoot closeModal={closeModal}>
      <div className={TITLE} style={{ marginBottom: "8px" }}>
        {title}
      </div>
      {items.map((it, i) => (
        <div key={i} style={{ marginBottom: "10px" }}>
          <div className={LABEL}>{it.label}</div>
          <div style={{ color: STEEL, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{it.text}</div>
        </div>
      ))}
      {actions.map((a) => (
        <ButtonItem
          key={a.label}
          layout="below"
          onClick={() => {
            closeModal?.();
            a.run();
          }}
        >
          {a.label}
        </ButtonItem>
      ))}
      <ButtonItem layout="below" onClick={() => closeModal?.()}>
        Close
      </ButtonItem>
    </ModalRoot>
  );
}

/** The tab's Details: the technical lines the main tab leaves out (folders,
 * the emulator, settings that can't be read, why something isn't offered),
 * each with its label, and the actions that go with them (Open folder). */
export function showDetailsSheet(title: string, items: DetailItem[], actions: { label: string; run: () => void }[] = []): void {
  showModal(<DetailsSheetModal title={title} items={items} actions={actions} />);
}

/** The card's face, the same on both pages: the label, the big number and
 * what it counts (or a line when there is nothing to count), the updates
 * chip, the status line and the X prompt. */
export function CardFace({
  label,
  value,
  valueText,
  updates,
  status,
  prompt,
}: {
  label: string;
  value?: number;
  valueText: string;
  updates: number;
  status: { text: string; role: ToneRole };
  prompt: string;
}) {
  return (
    <>
      <span className="forge-card-label">{label}</span>
      <span style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
        {value !== undefined ? <span className="forge-card-value">{value}</span> : null}
        <span className={TEXT} style={{ color: STEEL, flex: "0 1 auto" }}>
          {valueText}
        </span>
        <UpdatesChip n={updates} />
      </span>
      <span className="forge-card-status" style={{ color: ROLE_COLOR[status.role] }}>
        {plainError(status.text).text}
      </span>
      <span className="forge-card-prompt">
        <Prompt button="X" label={prompt} />
      </span>
    </>
  );
}

/** The card itself: one focus stop, A or X opens the Mods tab. */
export function ModsCardButton({
  onOpen,
  prompt,
  extraProps,
  children,
}: {
  onOpen: () => void;
  prompt: string;
  extraProps?: Record<string, string>;
  children: ReactNode;
}) {
  return (
    <>
      <ModsStyle />
      <DialogButton className={CARD} onClick={onOpen} onSecondaryButton={onOpen} onSecondaryActionDescription={prompt} {...(extraProps ?? {})}>
        {children}
      </DialogButton>
    </>
  );
}
