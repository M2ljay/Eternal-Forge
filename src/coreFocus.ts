// Core's one focus standard (Eternal Core 3.4.10, coreFocus.ts; CORE-UI.md
// "One focus standard"), for every focus and hover look Forge draws.
//
//   row   : list-like things (rows, the Mods card, panes you select): the grey
//           fill and a crimson bar inside the left edge.
//   under : what cannot take a left bar (buttons, chips, pills, tabs): the grey
//           fill and a crimson line along the bottom, inside the corners. A
//           crimson (primary) button keeps its fill and takes a white line.
//   tile  : art: a black gap, then a crimson ring following the corner.
//
// No lift, scale, glow, outline ring or inset shadow. 1.22.3: the bar used to
// be an inset box-shadow, which bends into a crescent on a rounded button; the
// bar and the line are background layers (two round caps and a bar between).
//
// Core publishes the values as window[Symbol.for("core.gameView")].style.focus;
// each is checked, and the same numbers are the defaults, so the look is the
// same with or without Core. Imports only palette.ts (itself import-free), so
// node tests can compile it alone.

import { BLACK, FOCUS_BAR, FOCUS_FILL, WHITE } from "./palette";

export interface CoreFocusStyle {
  fill: string;
  bar: string;
  text: string;
  row: { barWidthPx: number; insetPx: number; endPx: number };
  under: { heightPx: number; bottomPx: number; insetPx: number };
  tile: { ringGapPx: number; ringWidthPx: number };
}

export type CoreFocusKind = "row" | "under" | "tile";

export const DEFAULT_FOCUS: CoreFocusStyle = {
  fill: FOCUS_FILL,
  bar: FOCUS_BAR,
  text: WHITE,
  row: { barWidthPx: 3, insetPx: 6, endPx: 8 },
  under: { heightPx: 3, bottomPx: 4, insetPx: 10 },
  tile: { ringGapPx: 2, ringWidthPx: 3 },
};

const HEX = /^#[0-9a-fA-F]{6}$/;

function colour(value: unknown, fallback: string): string {
  return typeof value === "string" && HEX.test(value) ? value : fallback;
}

function measures<T extends Record<string, number>>(raw: unknown, fallback: T): T {
  if (typeof raw !== "object" || raw === null) return fallback;
  const p = raw as Record<string, unknown>;
  const out = { ...fallback } as Record<string, number>;
  for (const key of Object.keys(fallback)) {
    const value = p[key];
    if (typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 64) out[key] = value;
  }
  return out as T;
}

/** Core's published focus values, each checked; anything else keeps the default. */
export function focusStyle(raw: unknown): CoreFocusStyle {
  if (typeof raw !== "object" || raw === null) return DEFAULT_FOCUS;
  const p = raw as Record<string, unknown>;
  return {
    fill: colour(p.fill, DEFAULT_FOCUS.fill),
    bar: colour(p.bar, DEFAULT_FOCUS.bar),
    text: colour(p.text, DEFAULT_FOCUS.text),
    row: measures(p.row, DEFAULT_FOCUS.row),
    under: measures(p.under, DEFAULT_FOCUS.under),
    tile: measures(p.tile, DEFAULT_FOCUS.tile),
  };
}

/** The standard as Core publishes it now, or the defaults without Core. */
export function currentFocusStyle(): CoreFocusStyle {
  try {
    const view = (globalThis as unknown as Record<symbol, unknown>)[Symbol.for("core.gameView")];
    const style = typeof view === "object" && view !== null ? (view as Record<string, unknown>).style : undefined;
    return focusStyle(typeof style === "object" && style !== null ? (style as Record<string, unknown>).focus : undefined);
  } catch {
    return DEFAULT_FOCUS;
  }
}

function edgeLayers(color: string, row: CoreFocusStyle["row"]): string[] {
  const r = row.barWidthPx / 2;
  const x = row.insetPx + r;
  const y = row.endPx + r;
  const cap = (at: string) => `radial-gradient(circle at ${x}px ${at}, ${color} ${r}px, transparent ${r + 0.1}px)`;
  return [
    `background-image: ${cap(`${y}px`)}, ${cap(`calc(100% - ${y}px)`)}, linear-gradient(${color}, ${color})`,
    `background-size: 100% 100%, 100% 100%, ${row.barWidthPx}px calc(100% - ${2 * y}px)`,
    `background-position: 0 0, 0 0, ${row.insetPx}px 50%`,
    "background-repeat: no-repeat",
  ];
}

/** The line underneath as layers; *extra* (a gradient the element paints, its
 * progress fill) goes under the line. */
export function lineLayers(color: string, under: CoreFocusStyle["under"], extra?: string, widthPx?: number): string[] {
  const r = under.heightPx / 2;
  const y = under.bottomPx + r;
  const cap = (at: string) =>
    `radial-gradient(circle at ${at} calc(100% - ${y}px), ${color} ${r}px, transparent ${r + 0.1}px)`;
  const tail = extra ? [extra] : [];
  // A short line (widthPx, Core 3.4.19's 28 px) is centred; else it runs the
  // element's width inside the insets.
  const short = typeof widthPx === "number" && widthPx > 2 * r;
  const half = short ? widthPx / 2 - r : 0;
  const x = under.insetPx + r;
  const ends: [string, string] = short ? [`calc(50% - ${half}px)`, `calc(50% + ${half}px)`] : [`${x}px`, `calc(100% - ${x}px)`];
  const barWidth = short ? `${widthPx - 2 * r}px` : `calc(100% - ${2 * x}px)`;
  return [
    `background-image: ${[cap(ends[0]), cap(ends[1]), `linear-gradient(${color}, ${color})`, ...tail].join(", ")}`,
    `background-size: ${["100% 100%", "100% 100%", `${barWidth} ${under.heightPx}px`, ...tail.map(() => "100% 100%")].join(", ")}`,
    `background-position: ${["0 0", "0 0", `50% calc(100% - ${under.bottomPx}px)`, ...tail.map(() => "0 0")].join(", ")}`,
    "background-repeat: no-repeat",
  ];
}

export function focusRing(style: CoreFocusStyle = DEFAULT_FOCUS, color: string = style.bar): string {
  const { ringGapPx, ringWidthPx } = style.tile;
  return `0 0 0 ${ringGapPx}px ${BLACK}, 0 0 0 ${ringGapPx + ringWidthPx}px ${color}`;
}

const CLEARED = ["outline: none", "box-shadow: none", "transform: none", "filter: none", "text-shadow: none"];

export interface FocusOptions {
  fill?: string;
  bar?: string;
  text?: string;
  /** "under" only: a short centred line this wide (compact buttons). */
  lineWidthPx?: number;
}

/** Core 3.4.19 (W19 parity spec): a compact button's line is 28 x 3 px,
 * centred, inside the button. */
export const COMPACT_LINE_PX = 28;

/** One form's declarations, each !important, joined with "; " (no braces). */
export function focusCss(kind: CoreFocusKind, style: CoreFocusStyle = DEFAULT_FOCUS, options: FocusOptions = {}): string {
  const bar = options.bar ?? style.bar;
  let decls: string[];
  if (kind === "tile") {
    decls = ["outline: none", "filter: none", "transform: none", `box-shadow: ${focusRing(style, bar)}`];
  } else {
    const layers = kind === "row" ? edgeLayers(bar, style.row) : lineLayers(bar, style.under, undefined, options.lineWidthPx);
    decls = [`background-color: ${options.fill ?? style.fill}`, ...layers, `color: ${options.text ?? style.text}`, ...CLEARED];
  }
  return decls.map((d) => `${d} !important`).join("; ");
}

/** A crimson button's focus: its own fill kept, a white line underneath. */
export function primaryFocusCss(fill: string, style: CoreFocusStyle = DEFAULT_FOCUS, lineWidthPx?: number): string {
  return focusCss("under", style, { fill, bar: WHITE, text: WHITE, lineWidthPx });
}
