// 2026-12-13 01:56 KST
// 대회 화면의 모두에게 보이는 정보: 제목, 시작과 종료, 정답 공개 시각(종료 + 5분), 상태(DESIGN 7장).
import { contestStatus, formatKst } from '@/lib/kst';

const REVEAL_DELAY_MS = 5 * 60_000;

export default function ContestInfo({
  title,
  startsAt,
  endsAt,
  nowIso,
}: {
  title: string;
  startsAt: string;
  endsAt: string;
  nowIso: string;
}) {
  const revealAt = new Date(new Date(endsAt).getTime() + REVEAL_DELAY_MS).toISOString();
  return (
    <section aria-label="대회 정보">
      <h1 className="text-xl font-semibold">{title}</h1>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt>상태</dt>
        <dd>{contestStatus(startsAt, endsAt, nowIso)}</dd>
        <dt>시작 시각</dt>
        <dd>{formatKst(startsAt)}</dd>
        <dt>종료 시각</dt>
        <dd>{formatKst(endsAt)}</dd>
        <dt>정답 공개 시각</dt>
        <dd>{formatKst(revealAt)}</dd>
      </dl>
    </section>
  );
}
