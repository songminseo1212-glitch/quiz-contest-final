// 2026-12-11 19:45 KST
import { expect, test } from 'vitest';
import { shortSha } from '@/lib/sha';

test('shortSha cuts to 7 chars', () => expect(shortSha('4fc72a9abcdef')).toBe('4fc72a9'));
test('shortSha falls back to local', () => expect(shortSha(undefined)).toBe('local'));
