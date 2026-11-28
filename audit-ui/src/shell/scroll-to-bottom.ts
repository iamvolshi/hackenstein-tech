/**
 * Scroll so the newest turn is visible. scrollIntoView({ block: 'end' })
 * cannot do this job: it aligns the last child's bottom edge with the
 * scrollport's bottom edge, and the chat dock is sticky over that bottom
 * edge, so the newest turn landed underneath the composer and the person
 * had to scroll by hand. Scrolling the container itself to its bottom puts
 * the last turn above the dock, where it can be read.
 *
 * The scroller is the nearest ancestor that actually scrolls (the shell's
 * center column on a wide screen). On a narrow screen the columns stop
 * scrolling and the page itself scrolls, so the document is the fallback.
 * When nothing scrolls, the old scrollIntoView is the last resort.
 */
export function scrollToBottom(el: HTMLElement | null): void {
  if (!el) return;
  let node: HTMLElement | null = el.parentElement;
  while (node) {
    const overflowY = window.getComputedStyle(node).overflowY;
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 1) {
      node.scrollTop = node.scrollHeight;
      return;
    }
    node = node.parentElement;
  }
  const doc = document.scrollingElement;
  if (doc && doc.scrollHeight > doc.clientHeight + 1) {
    doc.scrollTop = doc.scrollHeight;
    return;
  }
  el.lastElementChild?.scrollIntoView?.({ block: 'end' });
}
