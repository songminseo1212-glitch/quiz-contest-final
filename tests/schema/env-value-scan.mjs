// 2026-12-13 20:42 KST
// db/schema.sql 에 로컬 환경 변수의 비밀 값이 그대로 들어갔는지 본다. 값은 출력하지 않고 변수 이름과 일치 개수만 낸다.
// 사용법: node tests/schema/env-value-scan.mjs
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadLocalEnv } from '../db/setup-test-users.mjs';

loadLocalEnv();
const text = readFileSync(resolve(import.meta.dirname, '../../db/schema.sql'), 'utf8');
const names = Object.keys(process.env).filter((k) => /PASSWORD|PW|SECRET|KEY|TOKEN|SERVICE_ROLE|DATABASE_URL|ANON/i.test(k));
let total = 0;
let checked = 0;
for (const k of names.sort()) {
  const v = process.env[k];
  if (!v || v.length < 6) continue;
  checked += 1;
  const n = text.split(v).length - 1;
  total += n;
  console.log(`${String(n).padStart(3)}  ${k}  (값 길이 ${v.length}, 값은 출력하지 않음)`);
}
console.log(`검사한 변수 ${checked}개, schema.sql 안에서 값이 그대로 나온 횟수 합계 ${total}`);
