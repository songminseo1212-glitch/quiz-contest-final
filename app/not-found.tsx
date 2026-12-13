// 2026-12-13 18:26 KST
// 없는 주소나 없는 대회를 열었을 때의 화면(PRD F1-4). 작업 12 단계 0에서 영어 기본 화면이 나오는 것을 찾음.
import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-xl font-semibold">페이지를 찾을 수 없습니다</h1>
      <p>주소가 틀렸거나 없는 대회입니다.</p>
      <Link href="/" className="underline">
        첫 화면으로 가기
      </Link>
    </section>
  );
}
