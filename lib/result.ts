// 2026-12-12 00:58 KST
// DB 오류를 화면의 result 문구로 바꾼다(DESIGN 11장).
// QZ_BLOCKED:<까닭>은 「막힘: <까닭>」으로, 그 밖의 오류는 원문을 서버 로그에만 남기고 감춘다.
const BLOCKED = 'QZ_BLOCKED:';

export type ActionResult = { result: string };

export function toResultMessage(error: { message?: string } | null): string {
  if (!error) return '';
  const message = error.message ?? '';
  const at = message.indexOf(BLOCKED);
  if (at >= 0) return `막힘: ${message.slice(at + BLOCKED.length).trim()}`;
  console.error('DB 오류:', message);
  return '막힘: 처리하지 못했습니다.';
}
