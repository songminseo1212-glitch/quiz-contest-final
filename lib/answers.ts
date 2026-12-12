// 2026-12-13 02:30 KST
// 고른 답을 브라우저 localStorage에 둔다(DESIGN 7장). 키는 응시 id이고, 값은 { 문항 id: 섞기 전 선택지 번호 }이다.
// 새로 고쳐도 고른 답이 남게 하는 용도이며, 점수와는 관계없다. 점수는 제출할 때 DB가 정한다.
export type Answers = Record<string, number>;

function isChoice(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 4;
}

export function loadAnswers(attemptId: string): Answers {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(attemptId) ?? 'null');
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter(([, v]) => isChoice(v))) as Answers;
  } catch {
    return {};
  }
}

export function saveAnswer(attemptId: string, questionId: string, choice: number): void {
  try {
    localStorage.setItem(attemptId, JSON.stringify({ ...loadAnswers(attemptId), [questionId]: choice }));
  } catch {
    // 저장소를 쓸 수 없으면 새로 고칠 때 고른 답이 사라질 뿐이다. 제출은 화면에 있는 값으로 한다.
  }
}
