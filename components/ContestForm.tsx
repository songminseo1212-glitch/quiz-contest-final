// 2026-12-13 01:11 KST
'use client';
// 출제자의 대회 개최 칸(공고 2.6.3항). 모든 검사는 DB 함수가 하므로 브라우저의 required, min은 두지 않는다.
// 그래야 잘못된 값도 서버로 가서 result에 「막힘」이 보인다.
import { useActionState } from 'react';
import { type ContestFormState, createContest } from '@/app/actions/contests';
import ResultBox from '@/components/ResultBox';

const INITIAL: ContestFormState = { result: '' };

export default function ContestForm() {
  const [state, action, pending] = useActionState(createContest, INITIAL);

  return (
    <form
      action={action}
      // 처리 중에 다시 누르면 대회가 두 개 생기므로 보내지 않는다. disabled는 쓰지 않는다(DESIGN 7장).
      onSubmit={(e) => {
        if (pending) e.preventDefault();
      }}
      noValidate
      className="flex max-w-sm flex-col gap-3"
    >
      <h2 className="font-semibold">대회 열기</h2>
      <label className="flex flex-col text-sm">
        제목
        <input name="title" data-testid="contest-title" defaultValue={state.title ?? ''} className="border px-2 py-1" />
      </label>
      <label className="flex flex-col text-sm">
        시작 시각(한국 시각)
        <input
          name="starts_at"
          type="datetime-local"
          data-testid="contest-starts"
          defaultValue={state.starts ?? ''}
          className="border px-2 py-1"
        />
      </label>
      <label className="flex flex-col text-sm">
        종료 시각(한국 시각)
        <input
          name="ends_at"
          type="datetime-local"
          data-testid="contest-ends"
          defaultValue={state.ends ?? ''}
          className="border px-2 py-1"
        />
      </label>
      <button type="submit" data-testid="contest-save" className="border px-3 py-1" aria-busy={pending}>
        {pending ? '저장하는 중' : '대회 저장'}
      </button>
      <ResultBox text={pending ? '' : state.result} />
    </form>
  );
}
