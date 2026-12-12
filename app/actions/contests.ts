// 2026-12-13 01:20 KST
'use server';
// 대회 개최와 수정(DESIGN 5.3절, 6장). 시각 판정은 DB 함수가 하고, 여기는 입력을 읽어 넘기고 결과를 result 문구로 돌려준다.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { parseKstInput } from '@/lib/kst';
import { type ActionResult, toResultMessage } from '@/lib/result';
import { createClient, getViewer } from '@/lib/supabase/server';

// 실패해도 넣은 값이 양식에서 사라지지 않도록, 읽은 값을 그대로 돌려준다.
export type ContestFormState = ActionResult & { title?: string; starts?: string; ends?: string };

function readForm(form: FormData) {
  return {
    title: String(form.get('title') ?? ''),
    starts: String(form.get('starts_at') ?? ''),
    ends: String(form.get('ends_at') ?? ''),
  };
}

function readTimes(v: { starts: string; ends: string }): { startsAt: string; endsAt: string } | null {
  try {
    return { startsAt: parseKstInput(v.starts), endsAt: parseKstInput(v.ends) };
  } catch {
    return null;
  }
}

const BAD_TIME = '막힘: 시작 시각과 종료 시각을 올바르게 넣어 주세요.';

export async function createContest(_prev: ContestFormState, form: FormData): Promise<ContestFormState> {
  const viewer = await getViewer();
  if (!viewer.userId) redirect('/login');

  const v = readForm(form);
  const times = readTimes(v);
  if (!times) return { result: BAD_TIME, ...v };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('qz_create_contest', {
    p_title: v.title,
    p_starts_at: times.startsAt,
    p_ends_at: times.endsAt,
  });
  if (error) return { result: toResultMessage(error), ...v };
  redirect(`/contests/${data}`);
}

export async function updateContest(_prev: ContestFormState, form: FormData): Promise<ContestFormState> {
  const viewer = await getViewer();
  if (!viewer.userId) redirect('/login');

  const id = String(form.get('id') ?? '');
  const v = readForm(form);
  const times = readTimes(v);
  if (!times) return { result: BAD_TIME, ...v };

  const supabase = await createClient();
  const { error } = await supabase.rpc('qz_update_contest', {
    p_id: id,
    p_title: v.title,
    p_starts_at: times.startsAt,
    p_ends_at: times.endsAt,
  });
  if (error) return { result: toResultMessage(error), ...v };
  revalidatePath(`/contests/${id}`);
  return { result: '저장함', ...v };
}
