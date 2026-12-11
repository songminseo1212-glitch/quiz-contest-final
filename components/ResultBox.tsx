// 2026-12-12 00:59 KST
// 화면마다 1개만 두는 마지막 동작의 결과(공고 2.6절 result).
export default function ResultBox({ text }: { text: string }) {
  return (
    <p data-testid="result" role="status" className="mt-3 min-h-6 text-sm">
      {text}
    </p>
  );
}
