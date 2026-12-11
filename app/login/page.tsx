// 2026-12-12 00:59 KST
import { redirect } from 'next/navigation';
import LoginForm from '@/components/LoginForm';
import { getViewer } from '@/lib/supabase/server';

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const viewer = await getViewer();
  if (viewer.userId) redirect(viewer.profile ? '/' : '/onboarding');
  const { error } = await searchParams;
  const initial = error === 'github' ? '막힘: 깃허브 로그인을 마치지 못했습니다. 다시 시도해 주세요.' : '';
  return <LoginForm initialResult={initial} />;
}
