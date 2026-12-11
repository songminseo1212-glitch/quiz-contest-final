// 2026-12-12 00:59 KST
'use client';
// 첫 로그인 뒤 역할 고르기. 한 번 고르면 바꿀 수 없다(공고 2.1절).
import { useActionState } from 'react';
import { chooseRole } from '@/app/actions/auth';
import ResultBox from '@/components/ResultBox';

export default function RoleForm({ defaultName }: { defaultName: string }) {
  const [state, action, pending] = useActionState(chooseRole, { result: '' });

  return (
    <form action={action} className="mt-3 flex max-w-sm flex-col gap-3">
      <label className="flex flex-col text-sm">
        표시 이름(1~30자, @는 쓸 수 없음)
        <input name="display_name" defaultValue={defaultName} maxLength={30} required className="border px-2 py-1" />
      </label>
      <fieldset className="flex gap-4 text-sm">
        <legend>역할</legend>
        <label>
          <input type="radio" name="role" value="setter" required /> 출제자
        </label>
        <label>
          <input type="radio" name="role" value="player" /> 응시자
        </label>
      </fieldset>
      <p className="text-sm">한 번 고르면 바꿀 수 없습니다.</p>
      <button type="submit" className="border px-3 py-1" aria-busy={pending}>
        {pending ? '저장하는 중' : '역할 정하기'}
      </button>
      <ResultBox text={pending ? '' : state.result} />
    </form>
  );
}
