// 2026-12-12 00:59 KST
// 로그인 뒤 돌아갈 주소는 이 앱 안의 상대 경로만 받는다(DESIGN 8장, PRD H24).
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return '/';
  return next;
}
