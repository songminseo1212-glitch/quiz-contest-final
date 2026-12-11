// 2026-12-12 00:59 KST
// 서버에서 쓰는 Supabase 클라이언트. 사용자 쿠키의 세션과 publishable 키로만 요청한다(secret 키는 쓰지 않음).
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // 서버 컴포넌트에서는 쿠키를 쓸 수 없다. 세션 갱신은 proxy.ts가 한다.
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {}
        },
      },
    },
  );
}

export type Viewer = {
  userId: string | null;
  profile: { display_name: string; role: 'setter' | 'player' } | null;
};

// 로그인한 사람과 그 프로필. 프로필이 없으면 역할을 아직 고르지 않은 것이다.
export async function getViewer(): Promise<Viewer> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub ?? null;
  if (!userId) return { userId: null, profile: null };
  const { data: profile } = await supabase
    .from('qz_profiles')
    .select('display_name, role')
    .eq('user_id', userId)
    .maybeSingle();
  return { userId, profile: (profile as Viewer['profile']) ?? null };
}
