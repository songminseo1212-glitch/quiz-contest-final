// 2026-12-13 02:32 KST
'use client';
// 응시자가 아직 응시하지 않았을 때의 구역(DESIGN 7장). 응시할 수 없는 까닭을 글로 보이고, 단추는 그대로 둔다.
// 누르면 DB 함수가 때와 문항 수를 다시 판정하고, 막히면 result에 「막힘」이 보인다(금지 동작은 기본으로 누르면 막힘).
import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { startAttempt } from '@/app/actions/attempts';
import type { ContestSummary } from '@/lib/types';

// 화면에 보이는 까닭이다. 판정은 DB가 한다.
function whyNot(s: ContestSummary): string | null {
  const now = new Date(s.db_now).getTime();
  if (now < new Date(s.starts_at).getTime()) return '아직 시작하지 않은 대회입니다.';
  if (now >= new Date(s.ends_at).getTime()) return '이미 끝난 대회입니다.';
  if (s.approved_count < 5 || s.approved_count > 20) return '승인한 문항이 5개에서 20개여야 응시할 수 있습니다.';
  return null;
}

export default function StartAttempt({
  contestId,
  summary,
  onResult,
}: {
  contestId: string;
  summary: ContestSummary;
  onResult: (text: string) => void;
}) {
  const router = useRouter();
  // 처리 중에 다시 누르면 같은 요청이 두 번 가므로, 렌더를 기다리지 않는 표시를 둔다. disabled는 쓰지 않는다(DESIGN 7장).
  const busy = useRef(false);
  const reason = whyNot(summary);

  async function onStart() {
    if (busy.current) return;
    busy.current = true;
    onResult('');
    try {
      const r = await startAttempt(contestId);
      onResult(r.result);
      if (r.ok) router.refresh();
    } catch {
      onResult('막힘: 처리하지 못했습니다.');
    } finally {
      busy.current = false;
    }
  }

  return (
    <section aria-label="응시" className="max-w-xl">
      {reason ? <p className="mb-2 text-sm">{reason}</p> : <p className="mb-2 text-sm">응시하면 제한 시간 5분이 바로 시작됩니다.</p>}
      <button type="button" data-testid="start-attempt" onClick={onStart} className="border px-3 py-1 text-sm">
        응시 시작
      </button>
    </section>
  );
}
