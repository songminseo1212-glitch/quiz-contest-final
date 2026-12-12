// 2026-12-13 02:32 KST
'use server';
// 응시 시작, 답안 제출, 화면 이탈 기록(DESIGN 5.3절, 7장). 검사와 시각 판정은 모두 DB 함수가 하고, 여기는 값을 넘기고 결과를 result 문구로 돌려준다.
// 브라우저에서 부르는 Server Action이므로 받은 값은 믿지 않고 DB 함수에 그대로 넘긴다.
import { redirect } from 'next/navigation';
import { toResultMessage, type ActionResult } from '@/lib/result';
import { createClient } from '@/lib/supabase/server';

// ok는 화면이 응시 구역을 다시 불러올지 정하는 데만 쓴다.
export type AttemptResult = ActionResult & { ok: boolean };

// 로그인했는지만 본다(프로필 조회 없이 한 번에). 응시자 역할인지는 DB 함수가 막는다.
async function requireLogin(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect('/login');
}

export async function startAttempt(contestId: string): Promise<AttemptResult> {
  const supabase = await createClient();
  await requireLogin(supabase);
  const { error } = await supabase.rpc('qz_start_attempt', { p_contest_id: contestId });
  if (error) return { result: toResultMessage(error), ok: false };
  return { result: '응시를 시작했습니다.', ok: true };
}

export async function submitAnswers(
  attemptId: string,
  answers: { question_id: string; choice: number }[],
): Promise<AttemptResult> {
  const supabase = await createClient();
  await requireLogin(supabase);
  const { data, error } = await supabase.rpc('qz_submit', { p_attempt_id: attemptId, p_answers: answers });
  if (error) return { result: toResultMessage(error), ok: false };
  const row = (Array.isArray(data) ? data[0] : data) as { score: number; is_late: boolean } | undefined;
  if (!row) return { result: '막힘: 처리하지 못했습니다.', ok: false };
  return {
    result: row.is_late ? '지각: 0점으로 기록되었습니다.' : `제출: ${row.score}점`,
    ok: true,
  };
}

// 화면을 벗어난 횟수를 1 늘리고 새 값을 돌려준다. 이 동작은 응시자가 한 것이 아니므로 result를 바꾸지 않는다.
// 처리하지 못하면(이미 제출함 등) -1을 돌려준다.
export async function recordLeave(attemptId: string): Promise<number> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return -1;
  const { data, error } = await supabase.rpc('qz_record_leave', { p_attempt_id: attemptId });
  if (error || typeof data !== 'number') return -1;
  return data;
}
