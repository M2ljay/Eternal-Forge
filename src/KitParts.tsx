// Forge's settings rows on Core's design brief (Option B: rows straight on the starfield, the #4B545D plate with the
// crimson bar on focus, Core's crimson switch, never Steam's blue). Each part draws with Core's plugin kit when Core
// publishes it (kitAccess.ts) and falls back to Forge's own controls otherwise, so Forge keeps working without Core.
import { ButtonItem, ToggleField } from "@decky/ui";
import type { ReactNode } from "react";

import { eternalKit, kitCss, kitOffers } from "./kitAccess";
import { CRIMSON_TEXT, STEEL_MUTED } from "./palette";

/** The kit's stylesheet, once per page; nothing without the kit. */
export function KitStyle() {
  const css = kitCss(eternalKit());
  return css ? <style data-forge-kit="">{css}</style> : null;
}

export function KitToggleRow(props: {
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  const kit = eternalKit();
  if (kitOffers(kit, "toggle", "Toggle")) {
    const Toggle = kit!.components.Toggle;
    return <Toggle label={props.label} description={props.description} checked={props.checked} disabled={props.disabled} onChange={props.onChange} />;
  }
  return <ToggleField label={props.label} description={props.description} checked={props.checked} disabled={props.disabled} onChange={props.onChange} />;
}

export function KitButtonRow(props: { label: string; description?: string; disabled?: boolean; onActivate: () => void }) {
  const kit = eternalKit();
  if (kitOffers(kit, "row", "Row")) {
    const Row = kit!.components.Row;
    return <Row label={props.label} description={props.description} disabled={props.disabled} onActivate={props.onActivate} />;
  }
  return (
    <ButtonItem layout="below" disabled={props.disabled} description={props.description} onClick={props.onActivate}>
      {props.label}
    </ButtonItem>
  );
}

/** A group's heading and its one-line purpose: the kit's Section and Hint, else the same small uppercase heading. */
export function KitSection({ title, blurb, children }: { title: string; blurb?: string; children: ReactNode }) {
  const kit = eternalKit();
  const Section = kitOffers(kit, "section", "Section") ? kit!.components.Section : null;
  const heading = Section ? (
    <Section title={title} />
  ) : (
    <div role="heading" aria-level={3} style={{ margin: "16px 0 6px", fontSize: "11px", fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: STEEL_MUTED }}>
      {title}
    </div>
  );
  return (
    <div data-forge-section="" style={{ marginBottom: "18px" }}>
      {heading}
      {blurb ? <KitHint>{blurb}</KitHint> : null}
      {children}
    </div>
  );
}

/** A line of secondary text; `attention` is a status line in Core's crimson words. */
export function KitHint({ children, tone }: { children: string; tone?: "attention" }) {
  const kit = eternalKit();
  if (kitOffers(kit, "hint", "Hint")) {
    const Hint = kit!.components.Hint;
    return <Hint tone={tone}>{children}</Hint>;
  }
  return (
    <div role={tone ? "status" : undefined} style={{ margin: "2px 0 8px", fontSize: "13px", lineHeight: 1.45, color: tone ? CRIMSON_TEXT : STEEL_MUTED }}>
      {children}
    </div>
  );
}
