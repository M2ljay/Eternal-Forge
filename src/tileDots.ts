// Forge's update dots on Library tiles, marked instead of matched (1.22.7,
// Core 3.4.25 AF1: no relational selectors in an injected stylesheet).
//
// The dot sits on a capsule's art wrapper, the <img>'s parent. On the TV
// (tour 3.4.24, json/10-library-all-games.json) a Library cell is
//   div[data-core-cover-cell] > div.WYgDg9NyCcMIVuMyZ_NBC (the focusable capsule)
//     > div._1R9r2OBCxAmtuUVrgBEUBw (art wrapper) > input, img
// so the wrapper is the img's parent element, the same element the old
// relational rule painted.
//
// Cost, by design:
// - A tile is looked at when it enters the DOM (a MutationObserver's
//   childList record) or when an <img>'s src changes (attributeFilter: src
//   only). Per new tile that is one getElementsByTagName("img") over the
//   tile's own few nodes and one URL match: O(1). A WeakSet keeps each <img>
//   to one look per update-set generation.
// - Focus moving between tiles changes classes (gpfocus), which this observer
//   does not watch: nothing runs while focus moves or the grid scrolls over
//   tiles already in the DOM. No layout reads anywhere (no rects, no styles).
// - A new update set (every 30 minutes at most, or after a mod change) is one
//   pass over the document's images; an empty set disconnects the observer.

import { DOT_ATTR, capsuleAppId } from "./forgeRules";

interface MarkElement {
  readonly parentElement: MarkElement | null;
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
}
interface ImageLike extends MarkElement {
  readonly tagName: string;
}
interface NodeLike {
  readonly nodeType: number;
  readonly tagName?: string;
  getElementsByTagName?(name: string): ArrayLike<ImageLike>;
}
interface RecordLike {
  readonly type: string;
  readonly target: unknown;
  readonly addedNodes: ArrayLike<unknown>;
}
interface ObserverLike {
  observe(target: unknown, options: Record<string, unknown>): void;
  disconnect(): void;
}
export interface DotDocument {
  readonly body: unknown;
  getElementsByTagName(name: string): ArrayLike<ImageLike>;
  querySelectorAll(selector: string): ArrayLike<MarkElement>;
}
export type ObserverFactory = (callback: (records: ArrayLike<RecordLike>) => void) => ObserverLike;

const ELEMENT_NODE = 1;
const isImage = (node: { tagName?: string }) => String(node.tagName ?? "").toUpperCase() === "IMG";

export interface TileDots {
  /** The app ids with an update waiting (empty: no dots, nothing observed). */
  update(appIds: Iterable<number>): void;
  /** Marks removed, observer disconnected. */
  stop(): void;
  /** For tests: how many <img> were looked at so far. */
  readonly looked: number;
}

export function createTileDots(doc: DotDocument, makeObserver: ObserverFactory): TileDots {
  let ids = new Set<number>();
  let seen = new WeakSet<object>();
  let observer: ObserverLike | null = null;
  let looked = 0;

  const mark = (img: ImageLike, force = false) => {
    if (!force && seen.has(img)) return;
    seen.add(img);
    looked++;
    const wrapper = img.parentElement;
    if (!wrapper) return;
    const id = capsuleAppId(img.getAttribute("src"));
    const on = id !== undefined && ids.has(id);
    const has = wrapper.getAttribute(DOT_ATTR) !== null;
    if (on && !has) wrapper.setAttribute(DOT_ATTR, "1");
    else if (!on && has) wrapper.removeAttribute(DOT_ATTR);
  };

  const added = (node: unknown) => {
    const n = node as NodeLike;
    if (!n || n.nodeType !== ELEMENT_NODE) return;
    if (isImage(n)) { mark(n as unknown as ImageLike); return; }
    const imgs = n.getElementsByTagName?.("img");
    if (imgs) for (let i = 0; i < imgs.length; i++) mark(imgs[i]);
  };

  const onRecords = (records: ArrayLike<RecordLike>) => {
    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      if (r.type === "attributes") {
        const target = r.target as ImageLike;
        if (target && isImage(target)) mark(target, true);
      } else {
        for (let j = 0; j < r.addedNodes.length; j++) added(r.addedNodes[j]);
      }
    }
  };

  const clearMarks = () => {
    const marked = doc.querySelectorAll(`[${DOT_ATTR}]`);
    for (let i = 0; i < marked.length; i++) marked[i].removeAttribute(DOT_ATTR);
  };

  return {
    update(appIds) {
      const next = new Set([...appIds].filter((a) => Number.isInteger(a) && a > 0));
      if (next.size === ids.size && [...next].every((a) => ids.has(a)) && (next.size === 0 || observer)) return;
      ids = next;
      seen = new WeakSet<object>();
      clearMarks();
      if (ids.size === 0) {
        observer?.disconnect();
        observer = null;
        return;
      }
      const imgs = doc.getElementsByTagName("img");
      for (let i = 0; i < imgs.length; i++) mark(imgs[i]);
      if (!observer) {
        observer = makeObserver(onRecords);
        observer.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
      }
    },
    stop() {
      observer?.disconnect();
      observer = null;
      ids = new Set();
      seen = new WeakSet<object>();
      clearMarks();
    },
    get looked() {
      return looked;
    },
  };
}
