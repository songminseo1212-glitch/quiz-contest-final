// 2026-12-13 01:38 KST
import { describe, expect, test } from 'vitest';
import { fetchAllPages } from '@/lib/fetch-all';

// rows 배열에서 [from, to] 구간을 돌려주는 가짜 쪽 읽기. 부른 구간을 calls에 남긴다.
function source(rows: number[]) {
  const calls: [number, number][] = [];
  const fetchPage = async (from: number, to: number) => {
    calls.push([from, to]);
    return { data: rows.slice(from, to + 1), error: null };
  };
  return { calls, fetchPage };
}

describe('fetchAllPages', () => {
  test('reads every row across several pages', async () => {
    const s = source([1, 2, 3, 4, 5, 6, 7]);
    const { data, error } = await fetchAllPages(s.fetchPage, 3);
    expect(error).toBeNull();
    expect(data).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(s.calls).toEqual([[0, 2], [3, 5], [6, 8]]);
  });

  test('stops after an empty page when the rows fill the last page exactly', async () => {
    const s = source([1, 2, 3, 4, 5, 6]);
    const { data } = await fetchAllPages(s.fetchPage, 3);
    expect(data).toEqual([1, 2, 3, 4, 5, 6]);
    expect(s.calls).toEqual([[0, 2], [3, 5], [6, 8]]);
  });

  test('one short page needs one request', async () => {
    const s = source([1, 2]);
    const { data } = await fetchAllPages(s.fetchPage, 3);
    expect(data).toEqual([1, 2]);
    expect(s.calls).toEqual([[0, 2]]);
  });

  test('no rows gives an empty list', async () => {
    const { data, error } = await fetchAllPages(source([]).fetchPage, 3);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  test('an error on a later page returns the error and no rows', async () => {
    const fetchPage = async (from: number) =>
      from === 0 ? { data: [1, 2, 3], error: null } : { data: null, error: { message: '끊김' } };
    const { data, error } = await fetchAllPages(fetchPage, 3);
    expect(data).toBeNull();
    expect(error).toEqual({ message: '끊김' });
  });

  test('default page size is 1000 rows, Supabase REST max rows', async () => {
    const rows = Array.from({ length: 1013 }, (_, i) => i);
    const s = source(rows);
    const { data } = await fetchAllPages(s.fetchPage);
    expect(data).toHaveLength(1013);
    expect(s.calls).toEqual([[0, 999], [1000, 1999]]);
  });
});
