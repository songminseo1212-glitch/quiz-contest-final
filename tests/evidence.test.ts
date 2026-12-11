// 2026-12-11 23:58 KST
// 증거 원문은 모두 가리기 스크립트를 거쳐 저장해야 한다(PLAN 절차 E 2번, EVIDENCE.md 사례 2).
// 이미 가린 파일은 한 번 더 가려도 바뀌지 않아야 한다.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { redact } from './redact.mjs';

const dir = join(import.meta.dirname, 'evidence');
const files = readdirSync(dir).filter((name) => name.endsWith('.md'));

test.each(files)('evidence %s has nothing left to redact', (name) => {
  const text = readFileSync(join(dir, name), 'utf8');
  expect(redact(text)).toBe(text);
});
