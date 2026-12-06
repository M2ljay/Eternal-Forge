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
// Core publishes no card or text tokens (window[Symbol.for("core.gameView")]
// carries the play bar's layout only); the float radius is read from its CSS
// variable, everything else is the measured default in forgeRules.ts.
import { ButtonItem, DialogButton, Focusable, ModalRoot, showModal } from "@decky/ui";
import type { CSSProperties, ReactNode } from "react";

import { CARD_FACE, MODS_LOOK, MODS_TEXT, ToneRole, plainError, updatesChip } from "./forgeRules";
import { CRIMSON, CRIMSON_TEXT, GREEN, GUNMETAL, GUNMETAL_RAISED, STEEL, STEEL_MUTED, WHITE } from "./palette";
import { currentFocusStyle, focusCss, primaryFocusCss } from "./coreFocus";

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
const FOCUS_UNDER = focusCss("under", F);
const FOCUS_PRIMARY = primaryFocusCss(CRIMSON, F);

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
  background: ${GUNMETAL_RAISED} !important;
  color: ${STEEL} !important;
  border: none !important;
  border-radius: ${CONTROL} !important;
  box-shadow: none !important;
  outline: none !important;
  min-width: 0 !important;
  font-size: ${MODS_TEXT.value}px !important;
}
.${BTN} {
  height: ${L.buttonHeightPx}px !important;
  padding: 0 ${L.buttonPadXPx}px !important;
  line-height: 1 !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  width: auto;
}
${FOCUS(`.${BTN}`)} { ${FOCUS_UNDER}; }
${FOCUS(`.${ROW}`)} { ${FOCUS_ROW}; }
.${BTN}.forge-primary { background: ${CRIMSON} !important; color: ${WHITE} !important; font-weight: 600; }
${FOCUS(`.${BTN}.forge-primary`)} { ${FOCUS_PRIMARY}; }
.${BTN}:disabled, .${BTN}.Disabled, .${ROW}:disabled { opacity: 0.45; }
.${CHIP} {
  display: inline-flex; align-items: center; height: 24px; padding: 0 8px; border-radius: ${SMALL}; flex: 0 0 auto; white-space: nowrap;
  font-size: ${MODS_TEXT.label}px; font-weight: 700; letter-spacing: ${L.labelTrackingPx}px; text-transform: uppercase;
  background: ${GUNMETAL_RAISED};
}
.${CHIP}.forge-chip-attention { background: ${CRIMSON}; color: ${WHITE}; }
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
.romm-ext-card:has(> .${CARD}) { display: flex; flex-direction: column; box-sizing: border-box; min-height: ${C.slotMinHeightPx}px; }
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
.forge-empty-title { font-size: ${MODS_TEXT.heading}px; font-weight: 500; color: ${WHITE}; line-height: 1.3; }
`;

/** The stylesheet, once per tab or card (React dedupes nothing here, but the
 * rules are identical, so a second copy changes nothing). */
export function ModsStyle() {
  return <style>{MODS_CSS}</style>;
}

/** The tab's root: a column of panes on the page's own black. */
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

/** A label, a one-line text, then its buttons. */
export function Line({ label, text, color, children }: { label?: string; text?: ReactNode; color?: string; children?: ReactNode }) {
  return (
    <Focusable flow-children="row" style={{ display: "flex", alignItems: "center", gap: `${L.gapPx}px`, minHeight: `${L.buttonHeightPx}px` }}>
      {label ? (
        <span className={LABEL} style={{ flex: "0 0 auto", minWidth: `${L.labelColumnPx}px` }}>
          {label}
        </span>
      ) : null}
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
    <div style={{ color, whiteSpace: "normal", overflowWrap: "anywhere" }}>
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

/** An item with a name and a hint line under it, then its buttons. */
export function ItemLine({ name, meta, children }: { name: ReactNode; meta?: ReactNode; children?: ReactNode }) {
  return (
    <Focusable flow-children="row" style={{ display: "flex", alignItems: "center", gap: `${L.gapPx}px`, minHeight: `${L.buttonHeightPx}px` }}>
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
      style={{ width: "auto", flex: fill ? "1 1 0" : "0 0 auto", ...style }}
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

/** The summary at the top of the tab: the count, the updates chip, an aside
 * (the ROM's platform) and the status line. */
/** The tab's first lines. With nothing installed (*empty*) the count reads as
 * the pane's heading, white in Core's heading size, over a hint line: Core's
 * empty state, rather than a stray steel line (1.22.3, Core 3.4.11 tour 23). */
export function Summary({ counts, updates, aside, status, empty }: { counts: ReactNode; updates: number; aside?: ReactNode; status: { text: string; role: ToneRole }; empty?: boolean }) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
        <span className={empty ? `${TEXT} forge-empty-title` : TEXT} style={{ color: empty ? WHITE : STEEL, flex: "0 1 auto" }}>
          {counts}
        </span>
        <UpdatesChip n={updates} />
        <span style={{ flex: "1 1 auto" }} />
        {aside ? <span className={LABEL}>{aside}</span> : null}
      </div>
      {empty && status.text === counts ? null : <StatusText text={status.text} color={ROLE_COLOR[status.role]} />}
    </>
  );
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
