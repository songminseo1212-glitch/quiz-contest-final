// 2026-12-13 02:35 KST
// 그 대회의 출제자가 보는 응시 목록(DESIGN 7장, 공고 2.2절 8번). 응시마다 화면을 벗어난 횟수(leave-count, 숫자만)를 둔다.
import { formatKst } from '@/lib/kst';
import type { AttemptListRow } from '@/lib/types';

export default function AttemptList({ rows }: { rows: AttemptListRow[] }) {
  return (
    <section aria-label="응시 목록" className="max-w-2xl">
      <h2 className="font-semibold">응시 목록({rows.length}명)</h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm">아직 응시한 사람이 없습니다.</p>
      ) : (
        <table className="mt-2 w-full border text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="px-2 py-1">이름</th>
              <th className="px-2 py-1">시작</th>
              <th className="px-2 py-1">제출</th>
              <th className="px-2 py-1">점수</th>
              <th className="px-2 py-1">지각</th>
              <th className="px-2 py-1">벗어난 횟수</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.started_at}-${r.display_name}`} className="border-b">
                <td className="px-2 py-1">{r.display_name}</td>
                <td className="px-2 py-1">{formatKst(r.started_at)}</td>
                <td className="px-2 py-1">{r.submitted_at ? formatKst(r.submitted_at) : '내지 않음'}</td>
                <td className="px-2 py-1">{r.score ?? '-'}</td>
                <td className="px-2 py-1">{r.is_late === null ? '-' : r.is_late ? '지각' : '제때'}</td>
                <td data-testid="leave-count" className="px-2 py-1">{r.leave_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
