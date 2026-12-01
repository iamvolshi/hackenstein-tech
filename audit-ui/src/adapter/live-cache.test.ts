/**
 * The live adapter's read cache: page loads ask for the same reads again
 * and again, so reads are held briefly and shared while in flight. A
 * chat turn clears the cache; a failure is never held.
 */
import { describe, expect, it, vi } from 'vitest';
import { createLiveAdapter, type FetchLike } from './live';

const BASE = 'https://connector.example';

function counting(): { fetch: FetchLike; hits: string[] } {
  const hits: string[] = [];
  const fetch: FetchLike = async (url) => {
    hits.push(url);
    if (url.endsWith('/chat')) {
      return new Response(JSON.stringify({
        message: 'hi', known: true, step: 1, total_steps: 1,
        engines: { arche: { reply: 'hi' }, katie: [], lessons_in_prompt: { injected: [], held: [] } },
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  return { fetch, hits };
}

describe('live adapter read cache', () => {
  it('holds a read: the second ask makes no new request', async () => {
    const s = counting();
    const a = createLiveAdapter(BASE, s.fetch);
    await a.fetchLessons();
    await a.fetchLessons();
    expect(s.hits.filter((u) => u.endsWith('/lessons'))).toHaveLength(1);
  });

  it('shares one request between asks in flight together', async () => {
    const s = counting();
    const a = createLiveAdapter(BASE, s.fetch);
    await Promise.all([a.fetchQuestions(), a.fetchQuestions(), a.fetchQuestions()]);
    expect(s.hits.filter((u) => u.endsWith('/questions'))).toHaveLength(1);
  });

  it('a chat turn clears the held reads', async () => {
    const s = counting();
    const a = createLiveAdapter(BASE, s.fetch);
    await a.fetchLessons();
    const turn = await a.chat('hello');
    expect(turn.ok).toBe(true);
    await a.fetchLessons();
    expect(s.hits.filter((u) => u.endsWith('/lessons'))).toHaveLength(2);
  });

  it('never holds a failure: the next ask tries again', async () => {
    let calls = 0;
    const fetch: FetchLike = async () => {
      calls += 1;
      return calls === 1
        ? new Response('down', { status: 503 })
        : new Response(JSON.stringify([]), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    const a = createLiveAdapter(BASE, fetch);
    expect((await a.fetchLessons()).ok).toBe(false);
    expect((await a.fetchLessons()).ok).toBe(true);
    expect(calls).toBe(2);
  });

  it('lets a held read go stale after its short life', async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(1_000_000);
      const s = counting();
      const a = createLiveAdapter(BASE, s.fetch);
      await a.fetchLessons();
      vi.setSystemTime(1_000_000 + 29_000);
      await a.fetchLessons();
      expect(s.hits.filter((u) => u.endsWith('/lessons'))).toHaveLength(1);
      vi.setSystemTime(1_000_000 + 31_000);
      await a.fetchLessons();
      expect(s.hits.filter((u) => u.endsWith('/lessons'))).toHaveLength(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('keys held reads by their arguments', async () => {
    const s = counting();
    const a = createLiveAdapter(BASE, s.fetch);
    await a.fetchRecord('order-1');
    await a.fetchRecord('order-2');
    await a.fetchRecord('order-1');
    expect(s.hits.filter((u) => u.includes('/record/'))).toHaveLength(2);
  });
});
