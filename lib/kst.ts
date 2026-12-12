// 2026-12-13 01:10 KST
// 한국 시각 읽기와 표시(DESIGN 6장). 판정은 DB의 now()가 하고, 여기는 입력을 읽고 화면에 보이는 일만 한다.
const NO_OFFSET = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(:\d{2})?$/;
const WITH_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

// datetime-local 값(`2026-12-15T09:00`)은 한국 시각으로 읽는다. 오프셋이 붙은 값은 그대로 둔다.
export function parseKstInput(value: string): string {
  const v = value.trim();
  const m = NO_OFFSET.exec(v);
  const result = m ? `${m[1]}T${m[2]}${m[3] ?? ':00'}+09:00` : WITH_OFFSET.test(v) ? v : null;
  if (!result || Number.isNaN(new Date(result).getTime()) || !dateExists(result)) {
    throw new Error(`시각 형식이 올바르지 않습니다: ${value}`);
  }
  return result;
}

// Date는 2026-02-31을 3월 3일로 넘겨 읽으므로, 날짜 부분이 달력에 있는지 따로 본다.
function dateExists(iso: string): boolean {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

const SEOUL = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// `2026-12-15 09:00` 형식으로 한국 시각을 보인다.
export function formatKst(iso: string): string {
  const p = Object.fromEntries(SEOUL.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

// datetime-local 칸에 넣을 값(`2026-12-15T09:00`)을 한국 시각으로 만든다.
export function toKstInput(iso: string): string {
  return formatKst(iso).replace(' ', 'T');
}

export type ContestStatus = '시작 전' | '진행 중' | '끝남';

// 화면에 보이는 상태 글. 시작 시각 이상, 종료 시각 미만이 진행 중이다.
export function contestStatus(startsAt: string, endsAt: string, nowIso: string): ContestStatus {
  const now = new Date(nowIso).getTime();
  if (now < new Date(startsAt).getTime()) return '시작 전';
  if (now < new Date(endsAt).getTime()) return '진행 중';
  return '끝남';
}
