/**
 * The waiting spinner: a small turning ring beside the words, so a page
 * that is still reading looks alive instead of stuck. Pure CSS motion
 * (style.css .spinner); still under prefers-reduced-motion.
 */
import { el } from '../inspector/dom.ts';

/** The turning ring alone, for lines that build their own words. */
export function spinnerEl(): HTMLSpanElement {
  const s = el('span', 'spinner');
  s.setAttribute('aria-hidden', 'true');
  return s;
}

/** A loading line: the spinner, then the words. `cls` keeps the line's own dress. */
export function loadingLine(text: string, cls = 'prompt-state loading'): HTMLParagraphElement {
  const p = el('p', cls);
  p.append(spinnerEl(), document.createTextNode(text));
  return p;
}
