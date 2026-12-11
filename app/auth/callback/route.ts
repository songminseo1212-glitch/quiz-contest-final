// 2026-12-12 00:59 KST
// 깃허브 OAuth 코드 교환. 프로필이 없으면 역할 고르기로, 있으면 돌아갈 주소(기본 첫 화면)로 보낸다.
import { NextResponse, type NextRequest } from 'next/server';
import { safeNext } from '@/lib/redirect';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  if (!code) return NextResponse.redirect(`${origin}/login?error=github`);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(`${origin}/login?error=github`);

  const { data: profile } = await supabase.from('qz_profiles').select('role').eq('user_id', data.user.id).maybeSingle();
  const to = profile ? safeNext(searchParams.get('next')) : '/onboarding';
  return NextResponse.redirect(`${origin}${to}`);
}
