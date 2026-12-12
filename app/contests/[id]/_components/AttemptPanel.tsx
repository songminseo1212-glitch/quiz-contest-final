// 2026-12-13 02:35 KST
'use client';
// 진행 중인 응시 구역(DESIGN 7장). 문항 전체를 한 화면에 보이고, 제한 시간이 지난 뒤에 들어와도 문항과 제출 단추를 남긴다(공고 12/04 보완 1번).
// 시간 규칙의 판정은 DB가 한다. 여기 남은 시간은 보여 주기만 하며, 지각 여부도 제출할 때 DB가 정한다.
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { recordLeave, submitAnswers } from '@/app/actions/attempts';
import { loadAnswers, saveAnswer, type Answers } from '@/lib/answers';
import { createLeaveTracker } from '@/lib/leave';
import type { AttemptQuestion } from '@/lib/types';

function formatRemaining(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}분 ${String(s % 60).padStart(2, '0')}초`;
}

export default function AttemptPanel({
  attemptId,
  questions,
  onResult,
}: {
  attemptId: string;
  questions: AttemptQuestion[];
  onResult: (text: string) => void;
}) {
  const router = useRouter();
  const meta = questions[0];
  // 남은 시간의 처음 값은 DB가 준 마감 시각과 DB 현재 시각의 차이다. 브라우저 시계는 쓰지 않는다.
  const initialRemaining = meta ? new Date(meta.deadline).getTime() - new Date(meta.db_now).getTime() : 0;
  const [remaining, setRemaining] = useState(initialRemaining);
  const [answers, setAnswers] = useState<Answers>({});
  const [leaveCount, setLeaveCount] = useState(meta?.leave_count ?? 0);
  const [sending, setSending] = useState(false);
  // 처리 중에 다시 누르면 같은 요청이 두 번 가고 둘째가 「막힘」으로 첫 「제출」을 덮으므로, 렌더를 기다리지 않는 표시를 둔다.
  // 성공하면 풀지 않는다(화면이 제출함 구역으로 바뀔 때까지 다시 보내지 않음). disabled는 쓰지 않는다(DESIGN 7장).
  const busy = useRef(false);

  // 새로 고쳐도 고른 답이 남게 한다. localStorage는 서버에서 읽을 수 없고, 처음 그린 화면이 서버 화면과 달라지면 안 되므로
  // 마운트 뒤에 한 번 읽어 넣는다(바깥 저장소와 맞추는 일이라 effect 안에서 상태를 바꾸는 것이 맞다).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnswers(loadAnswers(attemptId));
  }, [attemptId]);

  useEffect(() => {
    const t0 = performance.now();
    const id = setInterval(() => setRemaining(initialRemaining - (performance.now() - t0)), 1000);
    return () => clearInterval(id);
  }, [initialRemaining]);

  // 화면을 벗어나면 횟수를 DB에 1 더하고, 돌아온 새 값을 안내에 보인다. 막지는 않는다.
  useEffect(
    () =>
      createLeaveTracker({ doc: document, win: window }, () => {
        recordLeave(attemptId)
          .then((n) => {
            if (n >= 0) setLeaveCount(n);
          })
          .catch(() => {});
      }),
    [attemptId],
  );

  function choose(questionId: string, no: number) {
    setAnswers((prev) => ({ ...prev, [questionId]: no }));
    saveAnswer(attemptId, questionId, no);
  }

  async function onSubmit() {
    if (busy.current) return;
    busy.current = true;
    setSending(true);
    onResult('');
    try {
      // 고른 문항만 보낸다. 고르지 않은 문항은 DB가 틀린 것으로 센다.
      const list = questions.filter((q) => answers[q.question_id]).map((q) => ({ question_id: q.question_id, choice: answers[q.question_id] }));
      const r = await submitAnswers(attemptId, list);
      onResult(r.result);
      if (r.ok) router.refresh();
      else busy.current = false;
    } catch {
      onResult('막힘: 처리하지 못했습니다.');
      busy.current = false;
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-label="응시" className="max-w-xl">
      <p className="text-sm">남은 시간: {formatRemaining(remaining)}</p>
      {remaining <= 0 && <p className="mt-1 text-sm">제한 시간이 지났습니다. 지금 내면 지각으로 0점 처리됩니다.</p>}
      <p className="mt-1 text-sm">응시 화면을 {leaveCount}번 벗어났습니다. 이 횟수는 출제자에게 보입니다.</p>

      <ol className="mt-3 flex list-decimal flex-col gap-4 pl-5">
        {questions.map((q) => (
          <li key={q.question_id} data-testid="attempt-question" className="text-sm">
            <p className="font-medium">{q.body}</p>
            <div role="radiogroup" aria-label={q.body} className="mt-1 flex flex-col gap-1">
              {q.choices.map((c) => (
                <label key={c.no} data-testid="answer-choice" className="flex cursor-pointer items-center gap-2 border px-2 py-1">
                  <input
                    type="radio"
                    name={`q-${q.question_id}`}
                    value={c.no}
                    checked={answers[q.question_id] === c.no}
                    onChange={() => choose(q.question_id, c.no)}
                  />
                  <span>{c.text}</span>
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <button type="button" data-testid="submit-answers" onClick={onSubmit} aria-busy={sending} className="mt-4 border px-3 py-1 text-sm">
        {sending ? '보내는 중' : '답안 내기'}
      </button>
    </section>
  );
}
