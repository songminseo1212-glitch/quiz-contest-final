// 2026-12-11 19:47 KST
import { shortSha } from '@/lib/sha';

export default function Footer() {
  return (
    <footer className="mt-auto border-t px-4 py-3 text-sm text-gray-600">
      <span>판 </span>
      <span data-testid="build-sha">{shortSha(process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA)}</span>
      <span>, 제출자 </span>
      <span data-testid="submitter">1947 송민서</span>
    </footer>
  );
}
