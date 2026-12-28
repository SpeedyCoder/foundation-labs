/** Start and end offsets in an element's `textContent`. */
export type TextSpan = { start: number; end: number };

/** The part of the selection that is inside `element`, without outer space. */
export function selectedSpan(
  element: HTMLElement,
): (TextSpan & { range: Range }) | undefined {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;
  const range = selection.getRangeAt(0).cloneRange();
  if (!range.intersectsNode(element)) return;
  if (!element.contains(range.startContainer)) range.setStart(element, 0);
  if (!element.contains(range.endContainer)) {
    range.setEnd(element, element.childNodes.length);
  }

  const text = range.toString();
  if (text.trim() === "") return;
  const before = document.createRange();
  before.setStart(element, 0);
  before.setEnd(range.startContainer, range.startOffset);
  const offset = before.toString().length;
  return {
    start: offset + text.length - text.trimStart().length,
    end: offset + text.trimEnd().length,
    range,
  };
}

/** The reverse of `selectedSpan`. */
export function toRanges(element: HTMLElement, spans: TextSpan[]): Range[] {
  const nodes: { node: Text; start: number; end: number }[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let offset = 0;
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    nodes.push({ node, start: offset, end: offset + node.length });
    offset += node.length;
  }
  return spans.flatMap(({ start, end }) => {
    const first = nodes.find((node) => node.end > start);
    const last = nodes.find((node) => node.end >= end);
    if (!first || !last) return [];
    const range = document.createRange();
    range.setStart(first.node, start - first.start);
    range.setEnd(last.node, end - last.start);
    return [range];
  });
}

/** Highlights ranges with the `::highlight(name)` style, where supported. */
export function setHighlight(name: string, ranges: Range[]) {
  // Not only a check for undefined, because without support for highlights an
  // element with the id "Highlight" would take the place of the class.
  if (typeof Highlight !== "function") return;
  if (ranges.length > 0) CSS.highlights.set(name, new Highlight(...ranges));
  else CSS.highlights.delete(name);
}
