// 2026-12-12 00:59 KST
import { expect, test } from 'vitest';
import { safeNext } from '@/lib/redirect';

test.each([
  [undefined, '/'],
  ['', '/'],
  ['/contests/abc', '/contests/abc'],
  ['//evil.example', '/'],
  ['/\\evil.example', '/'],
  ['https://evil.example', '/'],
  ['contests', '/'],
])('safeNext(%s) is %s', (input, expected) => expect(safeNext(input)).toBe(expected));
