// 2026-12-13 02:00 KST
// 대회 화면(DESIGN 7장): 모두에게 보이는 정보와 순위표, 보는 사람에 따라 출제자 구역, 응시자 구역(응시 전, 진행 중, 제출함), 응시 목록.
import { notFound } from 'next/navigation';
import ResultBox from '@/components/ResultBox';
import { createClient, getViewer } from '@/lib/supabase/server';
import ContestInfo from './_components/ContestInfo';
import type { AttemptListRow, AttemptQuestion, ContestSummary, LeaderRow, MyResultRow } from '@/lib/types';
import AttemptList from './_components/AttemptList';
import Leaderboard from './_components/Leaderboard';
import PlayerArea from './_components/PlayerArea';
import SetterPanel, { type QuestionRow } from './_components/SetterPanel';

// AI 초안을 만드는 서버 동작이 이 화면에서 불려 시간이 걸릴 수 있다(OpenRouter 시간 제한 20초보다 길게).
export const maxDuration = 30;

const COLUMNS = 'id, body, choices, correct_choice, criterion, evidence, evidence_source, origin, approved';

export default async function ContestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  // 서로 기다릴 필요가 없는 읽기는 함께 보낸다. 순위표는 모두에게 보이고, 지각과 미제출은 DB 함수가 이미 뺀 값이다.
  const [viewer, contestRes, board] = await Promise.all([
    getViewer(),
    supabase.from('qz_contests').select('id, title, starts_at, ends_at, setter_id').eq('id', id).maybeSingle(),
    supabase.rpc('qz_leaderboard', { p_contest_id: id }),
  ]);
  const contest = contestRes.data;
  if (!contest) notFound();

  // 표시용 시각이다. 시간 규칙의 판정은 DB 함수가 DB의 now()로 한다.
  const nowIso = new Date().toISOString();
  const isSetter = viewer.userId !== null && viewer.userId === contest.setter_id;
  const started = new Date(nowIso).getTime() >= new Date(contest.starts_at).getTime();

  const leaderRows = (board.data ?? []) as LeaderRow[];

  // 응시자: 요약으로 구역을 고른다. 진행 중이면 문항을, 제출했으면 내 답안을 읽는다. 둘 다 DB가 본인 것만 준다.
  const isPlayer = !isSetter && viewer.profile?.role === 'player';
  let summary: ContestSummary | null = null;
  let attemptQuestions: AttemptQuestion[] = [];
  let myRows: MyResultRow[] = [];
  if (isPlayer) {
    const s = await supabase.rpc('qz_contest_summary', { p_contest_id: id });
    summary = ((s.data ?? [])[0] ?? null) as ContestSummary | null;
    if (summary?.my_state === 'in_progress' && summary.my_attempt_id) {
      const q = await supabase.rpc('qz_attempt_questions', { p_attempt_id: summary.my_attempt_id });
      attemptQuestions = (q.data ?? []) as AttemptQuestion[];
    } else if (summary?.my_state === 'submitted') {
      const r = await supabase.rpc('qz_my_result', { p_contest_id: id });
      myRows = (r.data ?? []) as MyResultRow[];
    }
  }

  let source = '';
  let questions: QuestionRow[] = [];
  let attemptList: AttemptListRow[] = [];
  if (isSetter) {
    // 읽기 제한(RLS)이 그 대회의 출제자에게만 자료와 문항을 읽게 한다.
    const [src, qs, list] = await Promise.all([
      supabase.from('qz_sources').select('body').eq('contest_id', id).maybeSingle(),
      supabase.from('qz_questions').select(COLUMNS).eq('contest_id', id).order('created_at', { ascending: true }),
      supabase.rpc('qz_attempt_list', { p_contest_id: id }),
    ]);
    source = src.data?.body ?? '';
    questions = (qs.data ?? []) as QuestionRow[];
    attemptList = (list.data ?? []) as AttemptListRow[];
  }

  const showPlayerArea = isPlayer && summary !== null;

  return (
    <section className="flex flex-col gap-6">
      <ContestInfo title={contest.title} startsAt={contest.starts_at} endsAt={contest.ends_at} nowIso={nowIso} />
      {isSetter && !started && <SetterPanel contest={contest} source={source} questions={questions} />}
      {showPlayerArea && summary && (
        <PlayerArea contestId={id} summary={summary} questions={attemptQuestions} myRows={myRows} />
      )}
      {!(isSetter && !started) && !showPlayerArea && <ResultBox text="" />}
      {isSetter && started && (
        <section aria-label="문항" className="max-w-xl">
          <h2 className="font-semibold">문항(읽기 전용, {questions.length}개)</h2>
          <ul className="mt-2 flex flex-col gap-3">
            {questions.map((q) => (
              <li key={q.id} className="border p-3 text-sm">
                <p className="font-medium">{q.body}</p>
                <ol className="mt-1 list-decimal pl-5">
                  {q.choices.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ol>
                <p className="mt-1">정답: {q.correct_choice}번</p>
                <p>승인: {q.approved ? '승인함' : '초안'}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {isSetter && <AttemptList rows={attemptList} />}
      <Leaderboard rows={leaderRows} />
    </section>
  );
}
