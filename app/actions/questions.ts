// 2026-12-13 01:55 KST
'use server';
// 자료, 문항 저장, 삭제, 승인(DESIGN 5.3절, 7장). 검사는 모두 DB 함수가 하고, 여기는 값을 넘기고 결과를 result 문구로 돌려준다.
// 브라우저에서 부르는 Server Action이므로 받은 값은 믿지 않고 DB 함수에 그대로 넘긴다.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requestDrafts } from '@/lib/ai/draft';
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

const AI_FAILED = '실패: AI 초안을 만들지 못했습니다. 아래 칸에 문항을 직접 입력해 주세요.';

// AI로 초안을 만든다(DESIGN 9장). 자료를 먼저 저장하는데, 로그인, 출제자, 시작 전 여부는 그 DB 함수가 막으므로 막히면 AI를 부르지 않는다.
// 받은 응답 전체를 검사한 뒤에만 넣고, 넣다가 실패하면 이번에 넣은 초안은 모두 지운다(일부만 생기지 않음).
// 근거의 출처는 AI가 알 수 없어 비워 두며, 출제자가 채워야 승인된다.
export async function aiDraft(contestId: string, sourceText: string): Promise<SetterResult> {
  await requireLogin();
  if (sourceText.trim() === '') return { result: '실패: 자료가 비어 있습니다. 아래 칸에 문항을 직접 입력해 주세요.', ok: false };
  const supabase = await createClient();

  const src = await supabase.rpc('qz_save_source', { p_contest_id: contestId, p_body: sourceText });
  if (src.error) return blocked(src.error);

  let drafts;
  try {
    drafts = await requestDrafts(sourceText, {
      apiKey: process.env.OPENROUTER_API_KEY ?? '',
      model: process.env.OPENROUTER_MODEL ?? '',
    });
  } catch (e) {
    // 키는 로그에 남기지 않는다. 오류 글에는 키가 들어 있지 않다.
    console.error('AI 초안 실패:', e instanceof Error ? e.message : String(e));
    return { result: AI_FAILED, ok: false };
  }

  const made: string[] = [];
  for (const d of drafts) {
    const { data, error } = await supabase.rpc('qz_save_question', {
      p_contest_id: contestId,
      p_id: null,
      p_body: d.body,
      p_choices: d.choices,
      p_correct_choice: d.correct_choice,
      p_criterion: d.criterion,
      p_evidence: d.evidence,
      p_evidence_source: '',
      p_origin: 'ai',
    });
    if (error || typeof data !== 'string') {
      console.error('AI 초안 저장 실패:', error?.message ?? '응답 형식');
      for (const id of made) await supabase.rpc('qz_delete_question', { p_id: id });
      revalidatePath(`/contests/${contestId}`);
      return { result: AI_FAILED, ok: false };
    }
    made.push(data);
  }
  revalidatePath(`/contests/${contestId}`);
  return { result: `초안 ${made.length}개를 만들었습니다.`, ok: true };
}
