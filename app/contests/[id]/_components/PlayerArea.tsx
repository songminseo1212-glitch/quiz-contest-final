// 2026-12-13 02:37 KST
'use client';
// 응시자가 보는 구역 전체(DESIGN 7장): 응시 전, 진행 중, 제출함 가운데 하나와 이 화면의 result 1개.
// 제출하면 화면을 다시 불러 구역이 바뀌는데, 이 컴포넌트는 그대로 남으므로 「제출: 3점」 같은 결과가 사라지지 않는다.
import { useState } from 'react';
import ResultBox from '@/components/ResultBox';
import type { AttemptQuestion, ContestSummary, MyResultRow } from '@/lib/types';
import AttemptPanel from './AttemptPanel';
import MyAnswers from './MyAnswers';
import StartAttempt from './StartAttempt';

export default function PlayerArea({
  contestId,
  summary,
  questions,
  myRows,
}: {
  contestId: string;
  summary: ContestSummary;
  questions: AttemptQuestion[];
  myRows: MyResultRow[];
}) {
  const [result, setResult] = useState('');
  return (
    <div className="flex flex-col gap-3">
      {summary.my_state === 'none' && <StartAttempt contestId={contestId} summary={summary} onResult={setResult} />}
      {summary.my_state === 'in_progress' && summary.my_attempt_id && (
        <AttemptPanel attemptId={summary.my_attempt_id} questions={questions} onResult={setResult} />
      )}
      {summary.my_state === 'submitted' && <MyAnswers rows={myRows} />}
      <ResultBox text={result} />
    </div>
  );
}
