// 2026-12-13 01:36 KST
// Supabase REST는 한 번에 최대 1000행까지만 돌려준다. 공고 2.6.1항(12/04 보완)은 대회 목록에 개수 제한을 두지 않게 하므로,
// 한 쪽이 가득 차면 다음 쪽을 이어서 읽어 전부 모은다.
const PAGE_SIZE = 1000;

type Page<T> = { data: T[] | null; error: { message?: string } | null };

export async function fetchAllPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<Page<T>>,
  pageSize = PAGE_SIZE,
): Promise<Page<T>> {
  const rows: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await fetchPage(from, from + pageSize - 1);
    if (error) return { data: null, error };
    rows.push(...(data ?? []));
    if (!data || data.length < pageSize) return { data: rows, error: null };
  }
}
