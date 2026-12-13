// 2026-12-13 20:01 KST
// 단계 4(data-testid 배포 화면 점검)에 쓰는 시험 대회를 시험 계정으로 만든다. 비밀 값은 출력하지 않는다.
// 지우는 일은 하지 않는다(정리는 사용자 승인 뒤에 따로 한다).
// 사용: node tests/screens/make-contests.mjs K   진행 중 대회(승인 문항 5개, 종료는 약 89분 뒤)
//       node tests/screens/make-contests.mjs L   시작 전 대회(승인 1개, 초안 3개, 시작은 2일 뒤)
import { createClient } from '@supabase/supabase-js';
import { NO_SESSION, TEST_USERS, adminClient, loadLocalEnv, requireEnv } from '../db/setup-test-users.mjs';

loadLocalEnv();
const MINUTE = 60_000;
const which = process.argv[2];
if (!['K', 'L'].includes(which)) {
  console.error('사용: node tests/screens/make-contests.mjs K 또는 L');
  process.exit(2);
}

const setter = createClient(requireEnv('NEXT_PUBLIC_SUPABASE_URL'), requireEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'), NO_SESSION);
const login = await setter.auth.signInWithPassword({ email: TEST_USERS.setterA.email, password: requireEnv('TEST_USER_PASSWORD') });
if (login.error) throw new Error('시험출제자A 로그인 실패: ' + login.error.message);

async function rpc(name, args) {
  const { data, error } = await setter.rpc(name, args);
  if (error) throw new Error(`${name} 실패: ${error.message}`);
  return data;
}

async function create(title, startsInMin, durationMin) {
  const startsAt = new Date(Date.now() + startsInMin * MINUTE);
  const endsAt = new Date(startsAt.getTime() + durationMin * MINUTE);
  return rpc('qz_create_contest', { p_title: title, p_starts_at: startsAt.toISOString(), p_ends_at: endsAt.toISOString() });
}

// 자료 1개와 그 자료에서 따온 근거로 유효한 문항 n개를 초안으로 넣는다(tests/db/helpers.ts의 addQuestions와 같다).
async function addDrafts(contestId, n) {
  const sentences = Array.from({ length: n }, (_, i) => `시험 근거 문장 ${i + 1}번입니다.`);
  await rpc('qz_save_source', { p_contest_id: contestId, p_body: sentences.join(' ') });
  const ids = [];
  for (let i = 0; i < n; i++) {
    ids.push(
      await rpc('qz_save_question', {
        p_contest_id: contestId,
        p_id: null,
        p_body: `시험 문항 ${i + 1}`,
        p_choices: [`가${i}`, `나${i}`, `다${i}`, `라${i}`],
        p_correct_choice: 1,
        p_criterion: '',
        p_evidence: sentences[i],
        p_evidence_source: '시험 자료',
        p_origin: 'manual',
      }),
    );
  }
  return ids;
}

let id;
if (which === 'K') {
  id = await create('[시험] 표지 점검 K 진행 중', 10, 100);
  const qs = await addDrafts(id, 5);
  for (const q of qs) await rpc('qz_approve_question', { p_id: q });
  // 시작과 종료를 11분 앞당겨 시작한 지 1분 지난 대회로 만든다(helpers.ts의 shiftContest와 같다, admin 전용).
  const admin = adminClient();
  const { data, error } = await admin.from('qz_contests').select('starts_at, ends_at').eq('id', id).single();
  if (error) throw new Error(error.message);
  const back = (iso) => new Date(new Date(iso).getTime() - 11 * MINUTE).toISOString();
  const up = await admin.from('qz_contests').update({ starts_at: back(data.starts_at), ends_at: back(data.ends_at) }).eq('id', id);
  if (up.error) throw new Error(up.error.message);
} else {
  id = await create('[시험] 표지 점검 L 시작 전', 2 * 24 * 60, 30);
  const qs = await addDrafts(id, 4);
  await rpc('qz_approve_question', { p_id: qs[0] });
}

const admin = adminClient();
const c = await admin.from('qz_contests').select('id, title, starts_at, ends_at, setter_id').eq('id', id).single();
const q = await admin.from('qz_questions').select('approved').eq('contest_id', id);
console.log(
  JSON.stringify({
    contest: which,
    id: c.data.id,
    title: c.data.title,
    starts_at: c.data.starts_at,
    ends_at: c.data.ends_at,
    questions: q.data.length,
    approved: q.data.filter((r) => r.approved).length,
    drafts: q.data.filter((r) => !r.approved).length,
    now: new Date().toISOString(),
  }),
);
