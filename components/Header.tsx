// 2026-12-11 19:47 KST
import Link from 'next/link';
import { logout } from '@/app/actions/auth';
import { getViewer } from '@/lib/supabase/server';

export default async function Header() {
  const viewer = await getViewer();
  return (
    <header className="flex items-center justify-between gap-4 border-b px-4 py-3">
      <Link href="/" className="font-semibold">
        퀴즈 대회 첫 화면
      </Link>
      {viewer.userId && (
        <div className="flex items-center gap-3 text-sm">
          <span>
            {viewer.profile
              ? `${viewer.profile.display_name}(${viewer.profile.role === 'setter' ? '출제자' : '응시자'})`
              : '역할을 고르기 전'}
          </span>
          <form action={logout}>
            <button data-testid="logout" type="submit" className="border px-2 py-1">
              로그아웃
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
