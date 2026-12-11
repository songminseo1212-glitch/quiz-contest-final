// 2026-12-12 00:59 KST
import { redirect } from 'next/navigation';
import RoleForm from '@/components/RoleForm';
import { createClient, getViewer } from '@/lib/supabase/server';

// 깃허브 이름으로 표시 이름을 미리 채운다. 이메일은 쓰지 않는다(PRD F2-8).
function nameFromMetadata(meta: Record<string, unknown> | undefined): string {
  for (const key of ['user_name', 'preferred_username', 'name', 'full_name']) {
    const value = meta?.[key];
    if (typeof value === 'string' && value.trim() && !value.includes('@')) return value.trim().slice(0, 30);
  }
  return '';
}

export default async function OnboardingPage() {
  const viewer = await getViewer();
  if (!viewer.userId) redirect('/login');
  if (viewer.profile) redirect('/');

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <section>
      <h1 className="text-xl font-semibold">역할 고르기</h1>
      <p className="mt-2 text-sm">출제자는 대회를 열고 문항을 넣습니다. 응시자는 대회에 응시합니다.</p>
      <RoleForm defaultName={nameFromMetadata(data.user?.user_metadata)} />
    </section>
  );
}
