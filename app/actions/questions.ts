// 2026-12-13 01:55 KST
'use server';
// 자료, 문항 저장, 삭제, 승인(DESIGN 5.3절, 7장). 검사는 모두 DB 함수가 하고, 여기는 값을 넘기고 결과를 result 문구로 돌려준다.
// 브라우저에서 부르는 Server Action이므로 받은 값은 믿지 않고 DB 함수에 그대로 넘긴다.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { toResultMessage } from '@/lib/result';
import { createClient, getViewer } from '@/lib/supabase/server';

// ok는 화면이 양식을 비울지 정하는 데만 쓴다.
export type SetterResult = { result: string; ok: boolean };

export type QuestionInput = {
  contestId: string;
  id: string | null;
  body: string;
  choices: string[];
  correct: number;
  criterion: string;
  evidence: string;
  evidenceSource: string;
  origin: string;
  // 자료 칸의 값. 비어 있지 않으면 문항을 저장하기 전에 자료도 함께 저장한다(공고 2.6.4항, DESIGN 7장).
  sourceText?: string;
};

async function requireLogin() {
  const viewer = await getViewer();
  if (!viewer.userId) redirect('/login');
}

function blocked(error: { message?: string } | null): SetterResult {
  return { result: toResultMessage(error), ok: false };
}

function sourceMessage(canceled: unknown): string {
  const n = Number(canceled) || 0;
  return n > 0 ? `저장함. 근거 문장이 자료에 없게 된 승인 문항 ${n}개를 초안으로 돌렸습니다.` : '저장함';
}

export async function saveSource(contestId: string, body: string): Promise<SetterResult> {
  await requireLogin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('qz_save_source', { p_contest_id: contestId, p_body: body });
  if (error) return blocked(error);
  revalidatePath(`/contests/${contestId}`);
  return { result: sourceMessage(data), ok: true };
}

export async function saveQuestion(input: QuestionInput): Promise<SetterResult> {
  await requireLogin();
  const supabase = await createClient();

  let canceled = 0;
  if (input.sourceText && input.sourceText.trim() !== '') {
    const src = await supabase.rpc('qz_save_source', { p_contest_id: input.contestId, p_body: input.sourceText });
    if (src.error) return blocked(src.error);
    canceled = Number(src.data) || 0;
  }

  const { error } = await supabase.rpc('qz_save_question', {
    p_contest_id: input.contestId,
    p_id: input.id,
    p_body: input.body,
    p_choices: input.choices,
    p_correct_choice: input.correct,
    p_criterion: input.criterion,
    p_evidence: input.evidence,
    p_evidence_source: input.evidenceSource,
    p_origin: input.origin,
  });
  if (error) return blocked(error);
  revalidatePath(`/contests/${input.contestId}`);
  return { result: canceled > 0 ? sourceMessage(canceled) : '저장함', ok: true };
}

export async function deleteQuestion(contestId: string, id: string): Promise<SetterResult> {
  await requireLogin();
  const supabase = await createClient();
  const { error } = await supabase.rpc('qz_delete_question', { p_id: id });
  if (error) return blocked(error);
  revalidatePath(`/contests/${contestId}`);
  return { result: '지움', ok: true };
}

export async function approveQuestion(contestId: string, id: string): Promise<SetterResult> {
  await requireLogin();
  const supabase = await createClient();
  const { error } = await supabase.rpc('qz_approve_question', { p_id: id });
  if (error) return blocked(error);
  revalidatePath(`/contests/${contestId}`);
  return { result: '승인함', ok: true };
}
