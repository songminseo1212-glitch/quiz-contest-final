// 2026-12-11 19:47 KST
// 대회 목록과 개최 칸은 작업 4에서 채운다.
import Link from 'next/link';
import LoginForm from '@/components/LoginForm';
import { getViewer } from '@/lib/supabase/server';

export default async function Home() {
  const viewer = await getViewer();
  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">공정한 온라인 퀴즈 대회</h1>
        <p className="mt-2">대회 목록은 준비 중입니다.</p>
      </div>
      {!viewer.userId && <LoginForm />}
      {viewer.userId && !viewer.profile && (
        <p>
          역할을 아직 고르지 않았습니다. <Link href="/onboarding" className="underline">역할 고르기</Link>
        </p>
      )}
    </section>
  );
}
