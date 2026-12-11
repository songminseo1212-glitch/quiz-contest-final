// 2026-12-11 19:47 KST
import Link from 'next/link';

// 로그인 상태 표시와 logout은 작업 3에서 채운다.
export default function Header() {
  return (
    <header className="border-b px-4 py-3">
      <Link href="/" className="font-semibold">
        퀴즈 대회 첫 화면
      </Link>
    </header>
  );
}
