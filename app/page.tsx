// 2026-12-11 19:47 KST
// 첫 화면: 대회 목록 전부(만든 순서의 최신이 위, 쪽 나누기 없음), 로그인 칸, 출제자의 개최 칸(DESIGN 7장).
import Link from 'next/link';
import ContestForm from '@/components/ContestForm';
import LoginForm from '@/components/LoginForm';
import ResultBox from '@/components/ResultBox';
import { fetchAllPages } from '@/lib/fetch-all';
import { contestStatus, formatKst } from '@/lib/kst';
import { createClient, getViewer } from '@/lib/supabase/server';

export default async function Home() {
  const viewer = await getViewer();
  const supabase = await createClient();
  // 개수 제한을 두지 않는다(공고 2.6.1항). 같은 시각에 만든 행이 있어도 쪽 사이에 겹치거나 빠지지 않게 id도 정렬에 쓴다.
  const { data: contests, error } = await fetchAllPages((from, to) =>
    supabase
      .from('qz_contests')
      .select('id, title, starts_at, ends_at')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, to),
  );
  // 상태 글은 화면에 보이는 용도다. 시간 규칙의 판정은 DB 함수가 DB의 now()로 한다.
  const nowIso = new Date().toISOString();

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">공정한 온라인 퀴즈 대회</h1>
        {error ? (
          <p className="mt-2">대회 목록을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>
        ) : !contests || contests.length === 0 ? (
          <p className="mt-2">아직 대회가 없습니다.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-3">
            {contests.map((c) => (
              <li key={c.id} className="text-sm">
                <Link href={`/contests/${c.id}`} data-testid="contest-link" className="underline">
                  {c.title}
                </Link>
                <div>
                  {contestStatus(c.starts_at, c.ends_at, nowIso)}, {formatKst(c.starts_at)} ~ {formatKst(c.ends_at)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {!viewer.userId && <LoginForm />}
      {viewer.userId && !viewer.profile && (
        <p>
          역할을 아직 고르지 않았습니다. <Link href="/onboarding" className="underline">역할 고르기</Link>
        </p>
      )}
      {viewer.profile?.role === 'setter' && <ContestForm />}
      {viewer.userId && viewer.profile?.role !== 'setter' && <ResultBox text="" />}
    </section>
  );
}
