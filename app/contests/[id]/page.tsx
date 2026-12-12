// 2026-12-13 02:00 KST
// 대회 화면(DESIGN 7장). 이번 작업(5)에서는 모두에게 보이는 정보와 출제자 구역을 만든다.
// 순위표, 응시 구역, 내 답안 구역은 작업 6 이후에 더한다.
import { notFound } from 'next/navigation';
import ResultBox from '@/components/ResultBox';
import { createClient, getViewer } from '@/lib/supabase/server';
import ContestInfo from './_components/ContestInfo';
import SetterPanel, { type QuestionRow } from './_components/SetterPanel';

const COLUMNS = 'id, body, choices, correct_choice, criterion, evidence, evidence_source, origin, approved';

export default async function ContestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const viewer = await getViewer();

  const { data: contest } = await supabase
    .from('qz_contests')
    .select('id, title, starts_at, ends_at, setter_id')
    .eq('id', id)
    .maybeSingle();
  if (!contest) notFound();

  // 표시용 시각이다. 시간 규칙의 판정은 DB 함수가 DB의 now()로 한다.
  const nowIso = new Date().toISOString();
  const isSetter = viewer.userId !== null && viewer.userId === contest.setter_id;
  const started = new Date(nowIso).getTime() >= new Date(contest.starts_at).getTime();

  let source = '';
  let questions: QuestionRow[] = [];
  if (isSetter) {
    // 읽기 제한(RLS)이 그 대회의 출제자에게만 자료와 문항을 읽게 한다.
    const [src, qs] = await Promise.all([
      supabase.from('qz_sources').select('body').eq('contest_id', id).maybeSingle(),
      supabase.from('qz_questions').select(COLUMNS).eq('contest_id', id).order('created_at', { ascending: true }),
    ]);
    source = src.data?.body ?? '';
    questions = (qs.data ?? []) as QuestionRow[];
  }

  return (
    <section className="flex flex-col gap-6">
      <ContestInfo title={contest.title} startsAt={contest.starts_at} endsAt={contest.ends_at} nowIso={nowIso} />
      {isSetter && !started && <SetterPanel contest={contest} source={source} questions={questions} />}
      {!(isSetter && !started) && <ResultBox text="" />}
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
    </section>
  );
}
