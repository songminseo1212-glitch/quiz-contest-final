// 2026-12-13 02:35 KST
// 응시자가 제출한 뒤 보는 내 답안과 점수(DESIGN 7장, 공고 2.3절 2번, 2.6.7항).
// 정답 공개 시각 전에는 my-answer-row 안에 정답이나 맞고 틀림에 관한 글을 두지 않는다. 안내 문구는 my-answers 바깥에 쓴다.
import type { MyResultRow } from '@/lib/types';

export default function MyAnswers({ rows }: { rows: MyResultRow[] }) {
  const first = rows[0];
  if (!first) return null;
  return (
    <section aria-label="내 답안" className="max-w-xl">
      <div data-testid="my-answers">
        <p className="text-sm">
          내 점수: <span data-testid="my-score">{first.score}</span>
        </p>
        <ol className="mt-2 flex list-decimal flex-col gap-3 pl-5">
          {rows.map((r) => (
            <li key={r.position} data-testid="my-answer-row" className="text-sm">
              <p className="font-medium">{r.body}</p>
              <p>
                내가 고른 답: <span data-testid="my-choice">{r.my_choice_text ?? '고르지 않음'}</span>
              </p>
              {r.revealed && (
                <p>
                  정답: <span data-testid="correct-choice">{r.correct_choice_text}</span>
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-2 text-sm">총 {rows.length}문항입니다.</p>
      {first.is_late && <p className="mt-1 text-sm">제한 시간이 지난 뒤에 내서 지각으로 기록되었습니다. 순위표에는 들어가지 않습니다.</p>}
      {!first.revealed && <p className="mt-1 text-sm">문항별 결과와 정답은 정답 공개 시각 뒤에 볼 수 있습니다.</p>}
    </section>
  );
}
