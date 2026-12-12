// 2026-12-13 02:45 KST
// AI 문항 초안(공고 2.5절, DESIGN 9장). 네트워크는 쓰지 않고 fetchImpl을 흉내 낸다.
import { describe, expect, test } from 'vitest';
import { parseDrafts, requestDrafts } from '@/lib/ai/draft';

const one = (n = 1) => ({
  body: `문항 ${n}`,
  choices: [`가${n}`, `나${n}`, `다${n}`, `라${n}`],
  correct_choice: 1,
  criterion: `기준 ${n}`,
  evidence: `근거 ${n}`,
});
const raw = (list: unknown) => JSON.stringify(list);

describe('parseDrafts', () => {
  test('parses up to three drafts', () => {
    const list = [1, 2, 3, 4, 5].map(one);
    const drafts = parseDrafts(raw(list));
    expect(drafts).toHaveLength(3);
    expect(drafts[0]).toEqual(one(1));
    expect(drafts[2].body).toBe('문항 3');
  });

  test('parses a single draft', () => {
    expect(parseDrafts(raw([one()]))).toEqual([one()]);
  });

  test('accepts a json code fence and an object with a drafts list', () => {
    expect(parseDrafts('```json\n' + raw([one()]) + '\n```')).toEqual([one()]);
    expect(parseDrafts(raw({ drafts: [one(2)] }))).toEqual([one(2)]);
  });

  test('rejects malformed json', () => {
    expect(() => parseDrafts('not json')).toThrow();
    expect(() => parseDrafts('')).toThrow();
  });

  test('rejects empty list', () => {
    expect(() => parseDrafts('[]')).toThrow();
    expect(() => parseDrafts(raw({ drafts: [] }))).toThrow();
    expect(() => parseDrafts('{}')).toThrow();
  });

  test('rejects a draft with 3 choices', () => {
    expect(() => parseDrafts(raw([{ ...one(), choices: ['가', '나', '다'] }]))).toThrow();
  });

  test('rejects a draft with 5 choices or an empty choice', () => {
    expect(() => parseDrafts(raw([{ ...one(), choices: ['가', '나', '다', '라', '마'] }]))).toThrow();
    expect(() => parseDrafts(raw([{ ...one(), choices: ['가', '나', '다', ' '] }]))).toThrow();
  });

  test('rejects a correct_choice outside 1 to 4 or not an integer', () => {
    for (const bad of [0, 5, 1.5, '1', null]) {
      expect(() => parseDrafts(raw([{ ...one(), correct_choice: bad }]))).toThrow();
    }
  });

  test('rejects a draft without body or evidence', () => {
    expect(() => parseDrafts(raw([{ ...one(), body: '' }]))).toThrow();
    expect(() => parseDrafts(raw([{ ...one(), evidence: '  ' }]))).toThrow();
    const noEvidence: Record<string, unknown> = { ...one() };
    delete noEvidence.evidence;
    expect(() => parseDrafts(raw([noEvidence]))).toThrow();
  });

  test('one bad draft makes the whole answer fail', () => {
    expect(() => parseDrafts(raw([one(1), { ...one(2), choices: ['가'] }]))).toThrow();
  });

  test('a missing criterion becomes an empty string', () => {
    const noCriterion: Record<string, unknown> = { ...one() };
    delete noCriterion.criterion;
    expect(parseDrafts(raw([noCriterion]))[0].criterion).toBe('');
  });
});

const ok = (content: string) => async () =>
  new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });

describe('requestDrafts', () => {
  const opts = { apiKey: 'sk-test-key-123', model: 'vendor/some-model:free' };

  test('returns the drafts and sends the key only in the Authorization header', async () => {
    let seenUrl = '';
    let seenInit: RequestInit | undefined;
    const fetchImpl = (async (url: string, init?: RequestInit) => {
      seenUrl = url;
      seenInit = init;
      return ok(raw([one()]))();
    }) as unknown as typeof fetch;
    const drafts = await requestDrafts('자료 본문입니다.', { ...opts, fetchImpl });
    expect(drafts).toEqual([one()]);
    expect(seenUrl).toBe('https://openrouter.ai/api/v1/chat/completions');
    const headers = seenInit!.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer sk-test-key-123');
    const body = JSON.parse(String(seenInit!.body));
    expect(body.model).toBe('vendor/some-model:free');
    expect(JSON.stringify(body.messages)).toContain('자료 본문입니다.');
  });

  test('request body never includes the key in the prompt', async () => {
    let bodyText = '';
    const fetchImpl = (async (_u: string, init?: RequestInit) => {
      bodyText = String(init!.body);
      return ok(raw([one()]))();
    }) as unknown as typeof fetch;
    await requestDrafts('자료', { ...opts, fetchImpl });
    expect(bodyText).not.toContain('sk-test-key-123');
  });

  test('requestDrafts throws on non-2xx', async () => {
    const fetchImpl = (async () => new Response('server error', { status: 500 })) as unknown as typeof fetch;
    await expect(requestDrafts('자료', { ...opts, fetchImpl })).rejects.toThrow();
  });

  test('requestDrafts throws on network error', async () => {
    const fetchImpl = (async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;
    await expect(requestDrafts('자료', { ...opts, fetchImpl })).rejects.toThrow();
  });

  test('requestDrafts throws on timeout', async () => {
    const fetchImpl = (() => new Promise(() => {})) as unknown as typeof fetch; // 응답하지 않음
    const t0 = Date.now();
    await expect(requestDrafts('자료', { ...opts, fetchImpl, timeoutMs: 50 })).rejects.toThrow();
    expect(Date.now() - t0).toBeLessThan(2000);
  });

  test('requestDrafts throws without api key or model', async () => {
    const fetchImpl = ok(raw([one()])) as unknown as typeof fetch;
    await expect(requestDrafts('자료', { apiKey: '', model: 'm', fetchImpl })).rejects.toThrow();
    await expect(requestDrafts('자료', { apiKey: 'k', model: '', fetchImpl })).rejects.toThrow();
  });

  test('throws when the answer has no text or is not drafts', async () => {
    const empty = (async () => new Response(JSON.stringify({ choices: [] }), { status: 200 })) as unknown as typeof fetch;
    await expect(requestDrafts('자료', { ...opts, fetchImpl: empty })).rejects.toThrow();
    const prose = ok('죄송하지만 만들 수 없습니다.') as unknown as typeof fetch;
    await expect(requestDrafts('자료', { ...opts, fetchImpl: prose })).rejects.toThrow();
  });

  test('throws without calling the network when the source is empty', async () => {
    let called = false;
    const fetchImpl = (async () => {
      called = true;
      return ok(raw([one()]))();
    }) as unknown as typeof fetch;
    await expect(requestDrafts('   ', { ...opts, fetchImpl })).rejects.toThrow();
    expect(called).toBe(false);
  });
});
