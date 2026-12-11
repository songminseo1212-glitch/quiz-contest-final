// 2026-12-11 19:45 KST
export function shortSha(sha?: string): string {
  return sha ? sha.slice(0, 7) : 'local';
}
