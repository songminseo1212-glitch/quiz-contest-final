// 2026-12-13 02:35 KST
// 순위표(DESIGN 7장, 공고 2.6.8항). 모두에게 보이고, rank, score, elapsed에는 숫자만 쓴다. 같은 순위는 같은 숫자로 보인다.
import type { LeaderRow } from '@/lib/types';

export default function Leaderboard({ rows }: { rows: LeaderRow[] }) {
  return (
    <section aria-label="순위표" className="max-w-xl">
      <h2 className="font-semibold">순위표</h2>
      <p className="mt-1 text-sm">제한 시간 안에 낸 응시만 들어갑니다. 점수는 높은 순, 같으면 걸린 시간(초)이 짧은 순입니다.</p>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm">아직 순위가 없습니다.</p>
      ) : (
        <table className="mt-2 w-full border text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="px-2 py-1">순위</th>
              <th className="px-2 py-1">이름</th>
              <th className="px-2 py-1">점수</th>
              <th className="px-2 py-1">걸린 시간(초)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.rank}-${r.display_name}`} data-testid="leaderboard-row" className="border-b">
                <td data-testid="rank" className="px-2 py-1">{r.rank}</td>
                <td data-testid="name" className="px-2 py-1">{r.display_name}</td>
                <td data-testid="score" className="px-2 py-1">{r.score}</td>
                <td data-testid="elapsed" className="px-2 py-1">{r.elapsed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
