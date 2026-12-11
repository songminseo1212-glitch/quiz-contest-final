// 2026-12-12 00:56 KST
import { expect, test, vi } from 'vitest';
import { toResultMessage } from '@/lib/result';

test('maps blocked', () =>
  expect(toResultMessage({ message: 'QZ_BLOCKED:이미 역할을 골랐습니다.' })).toBe('막힘: 이미 역할을 골랐습니다.'));
test('hides other db errors', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(toResultMessage({ message: 'duplicate key value' })).toBe('막힘: 처리하지 못했습니다.');
});
test('empty for no error', () => expect(toResultMessage(null)).toBe(''));
