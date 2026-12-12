> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 시험출제자A의 로그인 세션과 publishable 키로 REST(supabase-js rpc)를 직접 부름. 화면을 거치지 않음. 스크립트 본문은 아래 첫 덩어리, 출력은 둘째 덩어리.
```js
import { createClient } from '@supabase/supabase-js';
import { TEST_USERS, NO_SESSION, adminClient, loadLocalEnv, requireEnv } from './tests/db/setup-test-users.mjs';
loadLocalEnv();
const admin = adminClient();
const c = createClient(requireEnv('NEXT_PUBLIC_SUPABASE_URL'), requireEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'), NO_SESSION);
const login = await c.auth.signInWithPassword({ email: TEST_USERS.setterA.email, password: requireEnv('TEST_USER_PASSWORD') });
if (login.error) throw new Error('로그인 실패');
const show = (name, r) => console.log(`${name} -> status=${r.status} code=${r.error?.code ?? '-'} message=${r.error?.message ?? '(오류 없음)'}`);
const q = (contest, id, body, ev) => c.rpc('qz_save_question', { p_contest_id: contest, p_id: id, p_body: body, p_choices: ['가', '나', '다', '라'], p_correct_choice: 1, p_criterion: '', p_evidence: ev, p_evidence_source: '시험 자료', p_origin: 'manual' });
const start = new Date(Date.now() + 10 * 60000);
const made = await c.rpc('qz_create_contest', { p_title: '[시험] 시작 뒤 REST 확인', p_starts_at: start.toISOString(), p_ends_at: new Date(start.getTime() + 30 * 60000).toISOString() });
const contest = made.data;
try {
  await c.rpc('qz_save_source', { p_contest_id: contest, p_body: '시험 근거 문장 하나입니다. 시험 근거 문장 둘입니다.' });
  const q1 = (await q(contest, null, '승인된 문항', '시험 근거 문장 하나입니다.')).data;
  const q2 = (await q(contest, null, '초안 문항', '시험 근거 문장 둘입니다.')).data;
  await c.rpc('qz_approve_question', { p_id: q1 });
  console.log('[시작 전] 문항 2개 저장, 1개 승인함');
  const { data: row } = await admin.from('qz_contests').select('starts_at, ends_at').eq('id', contest).single();
  const back = (iso) => new Date(new Date(iso).getTime() - 11 * 60000).toISOString();
  await admin.from('qz_contests').update({ starts_at: back(row.starts_at), ends_at: back(row.ends_at) }).eq('id', contest);
  console.log('[시작 뒤] 대회를 11분 앞당겨 시작 시각이 1분 지난 상태로 만듦');
  show('qz_save_source (자료 바꾸기)       ', await c.rpc('qz_save_source', { p_contest_id: contest, p_body: '바뀐 자료입니다.' }));
  show('qz_save_question (새 문항 저장)    ', await q(contest, null, '시작 뒤 새 문항', '시험 근거 문장 하나입니다.'));
  show('qz_save_question (승인 문항 고치기)', await q(contest, q1, '시작 뒤 고침', '시험 근거 문장 하나입니다.'));
  show('qz_delete_question (문항 지우기)   ', await c.rpc('qz_delete_question', { p_id: q1 }));
  show('qz_approve_question (초안 승인)    ', await c.rpc('qz_approve_question', { p_id: q2 }));
  const src = (await admin.from('qz_sources').select('body').eq('contest_id', contest).single()).data;
  const qs = (await admin.from('qz_questions').select('body, approved').eq('contest_id', contest).order('body')).data;
  console.log('[DB 확인] 자료:', JSON.stringify(src.body));
  console.log('[DB 확인] 문항:', JSON.stringify(qs));
} finally {
  await admin.from('qz_questions').delete().eq('contest_id', contest);
  await admin.from('qz_sources').delete().eq('contest_id', contest);
  await admin.from('qz_contests').delete().eq('id', contest);
  console.log('[정리] 이 스크립트가 만든 대회, 자료, 문항만 지움');
}
```
```
89f67d7 feat: 자료, 문항, 승인 함수 정의(004_questions.sql, 아직 적용 전, 작업 5)
$ node --input-type=module - < (위 스크립트)
[시작 전] 문항 2개 저장, 1개 승인함
[시작 뒤] 대회를 11분 앞당겨 시작 시각이 1분 지난 상태로 만듦
qz_save_source (자료 바꾸기)        -> status=400 code=P0001 message=QZ_BLOCKED:시작한 대회는 자료를 바꿀 수 없습니다.
qz_save_question (새 문항 저장)     -> status=400 code=P0001 message=QZ_BLOCKED:시작한 대회는 문항을 저장할 수 없습니다.
qz_save_question (승인 문항 고치기) -> status=400 code=P0001 message=QZ_BLOCKED:시작한 대회는 문항을 저장할 수 없습니다.
qz_delete_question (문항 지우기)    -> status=400 code=P0001 message=QZ_BLOCKED:시작한 대회는 문항을 지울 수 없습니다.
qz_approve_question (초안 승인)     -> status=400 code=P0001 message=QZ_BLOCKED:시작한 대회는 문항을 승인할 수 없습니다.
[DB 확인] 자료: "시험 근거 문장 하나입니다. 시험 근거 문장 둘입니다."
[DB 확인] 문항: [{"body":"승인된 문항","approved":true},{"body":"초안 문항","approved":false}]
[정리] 이 스크립트가 만든 대회, 자료, 문항만 지움
```
