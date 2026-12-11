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

// 사례 4(2026-12-12): 따옴표로 싼 헤더에서 값 뒤의 닫는 따옴표까지 가려 명령이 바뀌었다.
// 가리기는 값만 바꾸고 따옴표와 나머지 글자는 그대로 두어야 한다(DESIGN 10장).
const AUTH = 'Author' + 'ization: Bearer';
test('keeps closing double quote after bearer value', () =>
  expect(redact(`curl -H "${AUTH} $TOKEN" "$URL"`)).toBe(`curl -H "${AUTH} [가림]" "$URL"`));
test('keeps closing single quote after bearer value', () =>
  expect(redact(`curl -H '${AUTH} abc.def' '$URL'`)).toBe(`curl -H '${AUTH} [가림]' '$URL'`));
test.each([
  `-H "${AUTH} abc"`,
  `-H '${AUTH} abc'`,
  `"cookie": "sb-abc-auth-token=xyz"`,
  `{"access_token":"abc","password":"p"}`,
  `"${OR}v1-abc" '${SECRET}abc'`,
  `"eyJhbGciOiJI.eyJzdWIiOiIx.c2ln"`,
])('masking keeps every quote: %s', (input) => {
  const quotes = (s: string) => s.replace(/[^"'`]/g, '');
  expect(quotes(redact(input))).toBe(quotes(input));
});
