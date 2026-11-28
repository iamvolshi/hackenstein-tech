import { describe, expect, it } from 'vitest';
import { scrollToBottom } from './scroll-to-bottom.ts';

function sizes(el: HTMLElement, scrollHeight: number, clientHeight: number): void {
  Object.defineProperty(el, 'scrollHeight', { value: scrollHeight, configurable: true });
  Object.defineProperty(el, 'clientHeight', { value: clientHeight, configurable: true });
}

describe('scrollToBottom', () => {
  it('scrolls the nearest scrolling ancestor to its bottom', () => {
    const outer = document.createElement('div');
    outer.style.overflowY = 'auto';
    const inner = document.createElement('div');
    inner.style.overflowY = 'visible';
    const leaf = document.createElement('div');
    inner.appendChild(leaf);
    outer.appendChild(inner);
    document.body.appendChild(outer);
    sizes(outer, 2000, 800);
    sizes(inner, 500, 500);
    scrollToBottom(leaf);
    expect(outer.scrollTop).toBe(2000);
    expect(inner.scrollTop).toBe(0);
    outer.remove();
  });

  it('skips an overflowing ancestor that does not scroll', () => {
    const outer = document.createElement('div');
    outer.style.overflowY = 'visible';
    const leaf = document.createElement('div');
    outer.appendChild(leaf);
    document.body.appendChild(outer);
    sizes(outer, 2000, 800);
    expect(() => scrollToBottom(leaf)).not.toThrow();
    expect(outer.scrollTop).toBe(0);
    outer.remove();
  });

  it('does nothing harmful when nothing scrolls', () => {
    const leaf = document.createElement('div');
    document.body.appendChild(leaf);
    expect(() => scrollToBottom(leaf)).not.toThrow();
    expect(() => scrollToBottom(null)).not.toThrow();
    leaf.remove();
  });
});
