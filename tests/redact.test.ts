// 2026-12-11 19:45 KST
import { expect, test } from 'vitest';
import { redact } from './redact.mjs';

// 가짜 값도 비밀 값 검색(PLAN 절차 E 4번)에 걸리지 않게, 키 모양 글자를 조각내어 만든다.
const OR = 'sk-or-';
const SECRET = 'sb_secret_';

test('masks bearer token', () =>
  expect(redact('Authorization: Bearer eyJhbGc.eyJzdWI.sig')).toBe('Authorization: Bearer [가림]'));
test('masks json tokens', () =>
  expect(redact(JSON.stringify({ access_token: 'abc', refresh_token: 'def' })))
    .toBe('{"access_token":"[가림]","refresh_token":"[가림]"}'));
test('masks cookies', () =>
  expect(redact('Set-Cookie: sb-abc-auth-token=xyz; Path=/')).toBe('Set-Cookie: [가림]'));
test('masks openrouter and secret keys', () =>
  expect(redact(`k=${OR}v1-123 s=${SECRET}456`)).toBe('k=[가림] s=[가림]'));
test('masks password fields', () =>
  expect(redact('{"password":"hunter2"}')).toBe('{"password":"[가림]"}'));
test('masks tokens in url fragments', () =>
  expect(redact('/#access_token=abc&refresh_token=def&type=bearer'))
    .toBe('/#access_token=[가림]&refresh_token=[가림]&type=bearer'));
test('masks bare jwt', () =>
  expect(redact('token eyJhbGciOiJI.eyJzdWIiOiIx.c2lnbmF0dXJl end')).toBe('token [가림] end'));
test('masks auth cookie inside json headers', () =>
  expect(redact('"cookie": "sb-abc-auth-token=xyz; other=1"')).toBe('"cookie": "sb-abc-auth-token=[가림]; other=1"'));
test('keeps publishable key and status lines', () =>
  expect(redact('HTTP/1.1 401 sb_publishable_xyz')).toBe('HTTP/1.1 401 sb_publishable_xyz'));
