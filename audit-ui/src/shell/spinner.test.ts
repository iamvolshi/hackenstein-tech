/**
 * The waiting spinner: a turning ring beside the words, so a page that
 * is still reading looks alive. The ring is decoration (aria-hidden);
 * the words carry the meaning.
 */
import { describe, expect, it } from 'vitest';
import { loadingLine, spinnerEl } from './spinner.ts';

describe('spinner', () => {
  it('the ring is hidden from assistive tech', () => {
    const s = spinnerEl();
    expect(s.className).toBe('spinner');
    expect(s.getAttribute('aria-hidden')).toBe('true');
  });

  it('a loading line carries the ring then the words', () => {
    const p = loadingLine('Reading the lessons...');
    expect(p.className).toBe('prompt-state loading');
    expect(p.firstElementChild?.className).toBe('spinner');
    expect(p.textContent).toBe('Reading the lessons...');
  });

  it('keeps a caller-given dress', () => {
    const p = loadingLine('Waking the connector…', 'picker-loading');
    expect(p.className).toBe('picker-loading');
    expect(p.querySelector('.spinner')).not.toBeNull();
    expect(p.textContent).toBe('Waking the connector…');
  });
});
