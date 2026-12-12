// 2026-12-13 02:28 KST
// 고른 답을 localStorage에 두어 새로 고쳐도 남게 한다(DESIGN 7장, 키는 응시 id).
// jsdom이 설치돼 있지 않아, localStorage를 Map으로 흉내 낸다. 실제 브라우저의 새로 고침은 작업 8 6단계에서 확인한다.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { loadAnswers, saveAnswer } from '@/lib/answers';

let store: Map<string, string>;

beforeEach(() => {
  store = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
});
afterEach(() => vi.unstubAllGlobals());

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const Q1 = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const Q2 = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

describe('answers', () => {
  test('answers survive reload via localStorage', () => {
    saveAnswer(A, Q1, 3);
    saveAnswer(A, Q2, 1);
    // 새로 고침: 메모리 상태 없이 저장소에서 다시 읽는다.
    expect(loadAnswers(A)).toEqual({ [Q1]: 3, [Q2]: 1 });
  });

  test('keys are per attempt', () => {
    saveAnswer(A, Q1, 2);
    saveAnswer(B, Q1, 4);
    expect(loadAnswers(A)).toEqual({ [Q1]: 2 });
    expect(loadAnswers(B)).toEqual({ [Q1]: 4 });
    expect([...store.keys()].sort()).toEqual([A, B]);
  });

  test('a later choice replaces the earlier one and keeps the others', () => {
    saveAnswer(A, Q1, 1);
    saveAnswer(A, Q2, 2);
    saveAnswer(A, Q1, 4);
    expect(loadAnswers(A)).toEqual({ [Q1]: 4, [Q2]: 2 });
  });

  test('nothing saved gives an empty object', () => {
    expect(loadAnswers(A)).toEqual({});
  });

  test('broken stored text gives an empty object', () => {
    store.set(A, 'not json');
    expect(loadAnswers(A)).toEqual({});
    store.set(A, '[1,2]');
    expect(loadAnswers(A)).toEqual({});
    store.set(A, 'null');
    expect(loadAnswers(A)).toEqual({});
  });

  test('values that are not an integer from 1 to 4 are dropped', () => {
    store.set(A, JSON.stringify({ [Q1]: 2, [Q2]: 9, x: 0, y: 1.5, z: '3' }));
    expect(loadAnswers(A)).toEqual({ [Q1]: 2 });
  });

  test('unavailable storage does not throw', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    });
    expect(loadAnswers(A)).toEqual({});
    expect(() => saveAnswer(A, Q1, 2)).not.toThrow();
  });
});
