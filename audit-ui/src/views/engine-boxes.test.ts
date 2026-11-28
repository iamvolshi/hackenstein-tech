import { describe, it, expect } from 'vitest';
import type { ChatTurn, ElleWork } from '../adapter/seam.ts';
import { engineLit } from './engine-boxes.ts';

function work(over: Partial<ElleWork> = {}): ElleWork {
  return { opened: [], closed: [], reasoned: 0, changed: [], ...over };
}

function turn(over: Partial<ChatTurn['engines']> = {}): ChatTurn {
  return {
    message: 'hello',
    known: true,
    step: null,
    total_steps: 0,
    engines: {
      arche: { reply: 'r' },
      erie: null,
      elle: null,
      elle_promoted: null,
      lessons_in_prompt: { subjects: [], injected: [], held: [] },
      katie: [],
      ...over,
    },
  };
}

describe('engineLit: ELLE', () => {
  it('is lit when the turn reports her question work, even when every list is empty', () => {
    expect(engineLit(turn({ elle_work: work() }), 'ELLE')).toBe(true);
  });

  it('is lit when she reasoned over open questions', () => {
    expect(engineLit(turn({ elle_work: work({ reasoned: 2 }) }), 'ELLE')).toBe(true);
  });

  it('is dark on a turn recorded before the report existed, with nothing else', () => {
    expect(engineLit(turn(), 'ELLE')).toBe(false);
  });

  it('the old rules still light it on those old turns (a lesson injected)', () => {
    const lesson = {
      event_id: 'l1',
      event_type: 'lesson',
      detail: 'd',
      rule: null,
      subject: null,
      status: 'promoted' as const,
    };
    expect(
      engineLit(turn({ lessons_in_prompt: { subjects: [], injected: [lesson], held: [] } }), 'ELLE'),
    ).toBe(true);
  });
});

describe('engineLit: KATIE and ERIE are unchanged', () => {
  it('KATIE lights only on a recorded entry; ERIE only when it looked', () => {
    expect(engineLit(turn(), 'KATIE')).toBe(false);
    expect(engineLit(turn(), 'ERIE')).toBe(false);
    expect(
      engineLit(turn({ katie: [{ kid: 1, subject: 's', entry_id: 'e', seated: true }] }), 'KATIE'),
    ).toBe(true);
    expect(
      engineLit(
        turn({
          erie: {
            state: 'not_found',
            question: 'q',
            text: '',
            provenance: [],
          },
        }),
        'ERIE',
      ),
    ).toBe(true);
  });
});
