import { describe, it, expect } from 'vitest';
import type { ChatTurn, ElleWork } from '../adapter/seam.ts';
import { engineItems, feedItems } from './activity-feed.ts';

function work(over: Partial<ElleWork> = {}): ElleWork {
  return { opened: [], closed: [], reasoned: 0, changed: [], ...over };
}

function turn(message: string, over: Partial<ChatTurn['engines']> = {}): ChatTurn {
  return {
    message,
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

const elleLines = (t: ChatTurn) => feedItems([t], []).filter((i) => i.engine === 'ELLE').map((i) => i.text);

describe('activity-feed: ELLE question work', () => {
  it('an empty report is still a line: ELLE ran her turn and found nothing new', () => {
    expect(elleLines(turn('hello', { elle_work: work() }))).toEqual([
      'ELLE listened: nothing new to learn this turn.',
    ]);
  });

  it('a reasoning pass over open questions with no changes is one line', () => {
    expect(elleLines(turn('hello', { elle_work: work({ reasoned: 2 }) }))).toEqual([
      'ELLE reasoned over 2 open questions.',
    ]);
    expect(elleLines(turn('hello', { elle_work: work({ reasoned: 1 }) }))).toEqual([
      'ELLE reasoned over 1 open question.',
    ]);
  });

  it('opened, closed and changed questions each get their own line, and no fallback line', () => {
    const lines = elleLines(
      turn('I love prog rock', {
        elle_work: work({
          opened: [{ number: 1, question: 'Is it so: Darren loves prog rock?' }],
          closed: [{ number: 2, question: 'Is it so: Darren hates rain?' }],
          changed: [{ number: 1, question: 'Is it so: Darren loves prog rock?', state: 'suspicion' }],
        }),
      }),
    );
    expect(lines).toEqual([
      'ELLE opened question 1: Is it so: Darren loves prog rock?',
      'ELLE closed question 2: Is it so: Darren hates rain?',
      'ELLE worked question 1: now suspicion.',
    ]);
  });

  it('a changed question with no state named yet says only that she worked it', () => {
    expect(
      elleLines(
        turn('hello', {
          elle_work: work({
            changed: [{ number: 3, question: 'Is it so: Darren loves prog rock?', state: null }],
          }),
        }),
      ),
    ).toEqual(['ELLE worked question 3.']);
  });

  it('a turn recorded before the report existed has no ELLE line from it', () => {
    expect(elleLines(turn('hello'))).toEqual([]);
  });

  it('engineItems returns only the ELLE lines for the ELLE box detail', () => {
    const t = turn('hello', { elle_work: work({ reasoned: 1 }) });
    expect(engineItems([t], 0, 'ELLE', []).map((i) => i.text)).toEqual([
      'ELLE reasoned over 1 open question.',
    ]);
    expect(engineItems([t], 0, 'KATIE', [])).toEqual([]);
  });
});
