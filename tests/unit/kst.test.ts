// 2026-12-13 01:09 KST
import { describe, expect, test } from 'vitest';
import { contestStatus, formatKst, parseKstInput, toKstInput } from '@/lib/kst';

describe('toKstInput', () => {
  test('gives a datetime-local value in Seoul time', () =>
    expect(toKstInput('2026-12-15T00:00:00Z')).toBe('2026-12-15T09:00'));
  test('crosses midnight in Seoul', () => expect(toKstInput('2026-12-15T15:30:00+00:00')).toBe('2026-12-16T00:30'));
  test('round trips with parseKstInput', () =>
    expect(parseKstInput(toKstInput('2026-12-15T00:00:00Z'))).toBe('2026-12-15T09:00:00+09:00'));
});

describe('parseKstInput', () => {
  test('reads datetime-local as KST', () => expect(parseKstInput('2026-12-15T09:00')).toBe('2026-12-15T09:00:00+09:00'));
  test('reads datetime-local with seconds as KST', () =>
    expect(parseKstInput('2026-12-15T09:00:30')).toBe('2026-12-15T09:00:30+09:00'));
  test('keeps explicit offset', () =>
    expect(parseKstInput('2026-12-15T09:00:00+09:00')).toBe('2026-12-15T09:00:00+09:00'));
  test('keeps explicit Z', () => expect(parseKstInput('2026-12-15T00:00:00Z')).toBe('2026-12-15T00:00:00Z'));
  test('trims surrounding spaces', () => expect(parseKstInput(' 2026-12-15T09:00 ')).toBe('2026-12-15T09:00:00+09:00'));
  test('rejects garbage', () => expect(() => parseKstInput('내일')).toThrow());
  test('rejects empty', () => expect(() => parseKstInput('')).toThrow());
  test('rejects a date that does not exist', () => expect(() => parseKstInput('2026-02-31T09:00')).toThrow());
  test('rejects an hour that does not exist', () => expect(() => parseKstInput('2026-12-15T25:00')).toThrow());
});

describe('formatKst', () => {
  test('formats in Seoul', () => expect(formatKst('2026-12-15T00:00:00Z')).toBe('2026-12-15 09:00'));
  test('crosses midnight in Seoul', () => expect(formatKst('2026-12-15T15:30:00Z')).toBe('2026-12-16 00:30'));
});

describe('contestStatus', () => {
  const s = '2026-12-15T09:00:00+09:00';
  const e = '2026-12-15T10:00:00+09:00';
  test('before start', () => expect(contestStatus(s, e, '2026-12-15T08:59:59+09:00')).toBe('시작 전'));
  test('exactly at start is in progress', () => expect(contestStatus(s, e, s)).toBe('진행 중'));
  test('just before end is in progress', () => expect(contestStatus(s, e, '2026-12-15T09:59:59+09:00')).toBe('진행 중'));
  test('exactly at end is over', () => expect(contestStatus(s, e, e)).toBe('끝남'));
});
