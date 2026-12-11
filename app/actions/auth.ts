// 2026-12-12 00:59 KST
'use server';
// 로그인, 깃허브 로그인, 로그아웃, 역할 고르기(DESIGN 8장). 결과는 result 문구로 돌려준다.
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { type ActionResult, toResultMessage } from '@/lib/result';
import { createClient } from '@/lib/supabase/server';

export async function login(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (!email || !password) return { result: '막힘: 이메일과 비밀번호를 넣어 주세요.' };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { result: '막힘: 이메일이나 비밀번호가 맞지 않습니다.' };

  const { data: profile } = await supabase.from('qz_profiles').select('role').eq('user_id', data.user.id).maybeSingle();
  redirect(profile ? '/' : '/onboarding');
}

export async function loginWithGithub(): Promise<void> {
  const h = await headers();
  const origin = h.get('origin') ?? `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect('/login?error=github');
  redirect(data.url);
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}

export async function chooseRole(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc('qz_choose_role', {
    p_display_name: String(form.get('display_name') ?? ''),
    p_role: String(form.get('role') ?? ''),
  });
  if (error) return { result: toResultMessage(error) };
  redirect('/');
}
