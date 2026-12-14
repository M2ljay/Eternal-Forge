// Eternal's plugin kit (Core 3.5.1+, Core's docs/eternal/PLUGIN-KIT.md): window.__eternalKit, version 1, published by
// Core's Big Picture plugin. Forge draws its rows, toggles and section headings with it when it is there and keeps its
// own look when it is not (Forge without Core, an older Core, a kit that failed to load). Only version 1 members are
// used, each behind kit.has(), and nothing here throws.
//
// Self-contained (no imports) so node tests can compile it alone (pnpm run test:kit).

export type EternalKitV1 = {
  version: 1;
  colors: { crimson: string; focusPlate: string; text: string; secondary: string; hint: string; background: string };
  css: string;
  focusCss: (kind: "row" | "under" | "tile") => string;
  toast: (options: { title?: string; body: string; kind?: "core" | "info" | "attention"; durationMs?: number }, sender?: string) => boolean;
  has: (feature: string) => boolean;
  components: Record<string, any>;
};

export const KIT_SENDER = "Forge";

/** Core's kit when version 1 is published on *win* (the plugin's window by default), else null. */
export function eternalKit(win: unknown = typeof window !== "undefined" ? window : undefined): EternalKitV1 | null {
  try {
    const kit = (win as { __eternalKit?: Partial<EternalKitV1> } | undefined)?.__eternalKit;
    if (!kit || kit.version !== 1 || typeof kit.has !== "function") return null;
    return kit as EternalKitV1;
  } catch {
    return null;
  }
}

/** Whether *kit* offers *feature* and the component that draws it (a v1 feature name: row, toggle, section, hint, ...). */
export function kitOffers(kit: EternalKitV1 | null, feature: string, component?: string): boolean {
  try {
    if (!kit || kit.has(feature) !== true) return false;
    return !component || typeof kit.components?.[component] === "function";
  } catch {
    return false;
  }
}

/** The kit's stylesheet, or "" when there is none or it carries something a stylesheet must not. */
export function kitCss(kit: EternalKitV1 | null): string {
  try {
    const css = kit && typeof kit.css === "string" ? kit.css : "";
    return /<\/style|:has\(|\[class\*=/i.test(css) ? "" : css;
  } catch {
    return "";
  }
}

/** A toast through Core's toaster (Core's mark on it) when the kit offers toasts; false otherwise. */
export function kitToast(body: string, title?: string, kit: EternalKitV1 | null = eternalKit()): boolean {
  try {
    return kitOffers(kit, "toast") && kit!.toast({ title, body, kind: "core" }, KIT_SENDER) === true;
  } catch {
    return false;
  }
}
