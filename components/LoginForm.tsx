// 2026-12-12 00:59 KST
'use client';
// 채점용 이메일 로그인과 깃허브 로그인. 첫 화면(로그아웃 상태)과 /login에 같은 것을 둔다.
import { useActionState } from 'react';
import { login, loginWithGithub } from '@/app/actions/auth';
import ResultBox from '@/components/ResultBox';

export default function LoginForm({ initialResult = '' }: { initialResult?: string }) {
  const [state, action, pending] = useActionState(login, { result: initialResult });

  return (
    <section className="max-w-sm">
      <h2 className="text-lg font-semibold">로그인</h2>
      <form action={action} className="mt-2 flex flex-col gap-2">
        <label className="flex flex-col text-sm">
          이메일
          <input data-testid="login-email" name="email" type="email" autoComplete="username" required className="border px-2 py-1" />
        </label>
        <label className="flex flex-col text-sm">
          비밀번호
          <input data-testid="login-password" name="password" type="password" autoComplete="current-password" required className="border px-2 py-1" />
        </label>
        <button data-testid="login-submit" type="submit" className="border px-3 py-1" aria-busy={pending}>
          {pending ? '로그인하는 중' : '로그인'}
        </button>
      </form>
      <form action={loginWithGithub} className="mt-2">
        <button data-testid="login-github" type="submit" className="border px-3 py-1">
          깃허브로 로그인
        </button>
      </form>
      <ResultBox text={pending ? '' : state.result} />
    </section>
  );
}
