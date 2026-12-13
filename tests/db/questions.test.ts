// 2026-12-13 01:47 KST
// 작업 5: 자료, 문항, 승인. 실제 Supabase 프로젝트에 시험 계정으로 요청한다.
import { afterAll, describe, expect, test, vi } from 'vitest';
import {
  addQuestions,
  admin,
  anonClient,
  asUser,
  deleteMadeContests,
  expectBlocked,
  expectDenied,
  makeContest,
  shiftContest,
} from './helpers';

vi.setConfig({ testTimeout: 20_000 });

type Client = Awaited<ReturnType<typeof asUser>>;
type Q = {
  id?: string | null;
  body?: string;
  choices?: string[];
  correct?: number;
  criterion?: string;
  evidence?: string;
  source?: string;
  origin?: string;
};

const SOURCE = '근거 문장입니다. 다른 문장도 있습니다.';

const saveSource = (c: Client, contestId: string, body: string) =>
  c.rpc('qz_save_source', { p_contest_id: contestId, p_body: body });

const saveQuestion = (c: Client, contestId: string, o: Q = {}) =>
  c.rpc('qz_save_question', {
    p_contest_id: contestId,
    p_id: o.id ?? null,
    p_body: o.body ?? '본문',
    p_choices: o.choices ?? ['가', '나', '다', '라'],
    p_correct_choice: o.correct ?? 1,
    p_criterion: o.criterion ?? '',
    p_evidence: o.evidence ?? '근거 문장입니다.',
    p_evidence_source: o.source ?? '시험 자료',
    p_origin: o.origin ?? 'manual',
  });

const approve = (c: Client, id: string) => c.rpc('qz_approve_question', { p_id: id });

async function approved(id: string) {
  const { data } = await admin().from('qz_questions').select('approved').eq('id', id).single();
  return data!.approved as boolean;
}

// 자료가 있는 새 대회에 초안 1개를 넣는다.
async function draft(o: Q = {}, source = SOURCE) {
  const setter = await asUser('setterA');
  const contestId = await makeContest(setter);
  if (source !== '') expect((await saveSource(setter, contestId, source)).error).toBeNull();
  const { data, error } = await saveQuestion(setter, contestId, o);
  expect(error).toBeNull();
  return { setter, contestId, id: data as string };
}

afterAll(deleteMadeContests);

describe('save and approve', () => {
  test('saved question starts as draft', async () => {
    const { id } = await draft();
    expect(await approved(id)).toBe(false);
  });

  test('keeps criterion, evidence, source and origin', async () => {
    const { id } = await draft({ criterion: '기준', evidence: '근거 문장입니다.', source: '출처', origin: 'ai' });
    const { data } = await admin().from('qz_questions').select('criterion,evidence,evidence_source,origin').eq('id', id).single();
    expect(data).toEqual({ criterion: '기준', evidence: '근거 문장입니다.', evidence_source: '출처', origin: 'ai' });
  });

  test('approves a valid draft', async () => {
    const { setter, id } = await draft();
    expect((await approve(setter, id)).error).toBeNull();
    expect(await approved(id)).toBe(true);
  });

  test('approves without criterion when there is no superlative (F5-2)', async () => {
    const { setter, id } = await draft({ criterion: '' });
    expect((await approve(setter, id)).error).toBeNull();
  });

  test.each(['가장', '최초', '최고', '제일', '최대', '최소'])('blocks superlative %s in body without criterion', async (w) => {
    const { setter, id } = await draft({ body: `다음 중 ${w} 큰 것은?` });
    await expectBlocked(approve(setter, id), '판단 기준');
    expect(await approved(id)).toBe(false);
  });

  test('approves superlative in body when criterion is given', async () => {
    const { setter, id } = await draft({ body: '다음 중 가장 큰 것은?', criterion: '면적 기준' });
    expect((await approve(setter, id)).error).toBeNull();
  });

  test('blocks superlative in a choice without criterion', async () => {
    const { setter, id } = await draft({ choices: ['가', '최대 규모', '다', '라'] });
    await expectBlocked(approve(setter, id), '판단 기준');
  });

  test('blocks evidence not in source', async () => {
    const { setter, id } = await draft({ evidence: '자료에 없는 문장입니다.' });
    await expectBlocked(approve(setter, id), '근거 문장이 자료에 없습니다');
  });

  test('blocks blank evidence', async () => {
    const { setter, id } = await draft({ evidence: '   ' });
    await expectBlocked(approve(setter, id), '근거 문장');
  });

  test('blocks when source is empty', async () => {
    const { setter, id } = await draft({}, '');
    await expectBlocked(approve(setter, id), '자료가 비어');
  });

  test('approves evidence that differs only in whitespace', async () => {
    const { setter, id } = await draft({ evidence: '첫째 줄 둘째 줄입니다.' }, '첫째  줄\r\n둘째\t줄입니다.');
    expect((await approve(setter, id)).error).toBeNull();
  });

  test('blocks evidence that differs in characters', async () => {
    const { setter, id } = await draft({ evidence: '근거 문장입니다!' });
    await expectBlocked(approve(setter, id), '근거 문장이 자료에 없습니다');
  });

  test('blocks blank evidence_source', async () => {
    const { setter, id } = await draft({ source: '   ' });
    await expectBlocked(approve(setter, id), '근거의 출처');
  });

  test('blocks duplicate choices ignoring case and spaces', async () => {
    const { setter, id } = await draft({ choices: ['Apple', ' apple ', '다', '라'] });
    await expectBlocked(approve(setter, id), '선택지');
  });

  test('editing approved question returns it to draft', async () => {
    const { setter, contestId, id } = await draft();
    await approve(setter, id);
    expect((await saveQuestion(setter, contestId, { id, body: '고친 본문' })).error).toBeNull();
    expect(await approved(id)).toBe(false);
    const { data } = await admin().from('qz_questions').select('body').eq('id', id).single();
    expect(data!.body).toBe('고친 본문');
  });

  test('editing keeps the original origin', async () => {
    const { setter, contestId, id } = await draft({ origin: 'ai' });
    await saveQuestion(setter, contestId, { id, origin: 'manual' });
    const { data } = await admin().from('qz_questions').select('origin').eq('id', id).single();
    expect(data!.origin).toBe('ai');
  });

  test('delete removes the question', async () => {
    const { setter, id } = await draft();
    expect((await setter.rpc('qz_delete_question', { p_id: id })).error).toBeNull();
    const { data } = await admin().from('qz_questions').select('id').eq('id', id);
    expect(data).toHaveLength(0);
  });

  test('approving more than 20 is not blocked (F5-10)', async () => {
    const setter = await asUser('setterA');
    const contestId = await makeContest(setter);
    const ids = await addQuestions(setter, contestId, 21, { approve: true });
    expect(ids).toHaveLength(21);
  }, 60_000);
});

// 작업 12 허점 시험(tests/evidence/20261213-1523-attacks-stage2.md)에서 뚫린 승인 규칙 우회. 보이지 않는 글자(폭 없는 공백 등)와 호환 문자.
describe('task12 invisible characters', () => {
  test('blocks superlative split by zero width space in body (V1)', async () => {
    const { setter, id } = await draft({ body: '가​장 큰 것은?' });
    await expectBlocked(approve(setter, id), '판단 기준');
  });

  test('blocks superlative split by zero width joiner in a choice (V1c)', async () => {
    const { setter, id } = await draft({ choices: ['최‍고 기록', '나', '다', '라'] });
    await expectBlocked(approve(setter, id), '판단 기준');
  });

  test('blocks criterion that is only a zero width space (V3d)', async () => {
    const { setter, id } = await draft({ body: '가장 큰 것은?', criterion: '​' });
    await expectBlocked(approve(setter, id), '판단 기준');
  });

  test('blocks criterion that is only a hangul filler', async () => {
    const { setter, id } = await draft({ body: '가장 큰 것은?', criterion: 'ㅤ' });
    await expectBlocked(approve(setter, id), '판단 기준');
  });

  test('blocks evidence_source that is only a zero width space (V3a)', async () => {
    const { setter, id } = await draft({ source: '​' });
    await expectBlocked(approve(setter, id), '근거의 출처');
  });

  test('blocks evidence_source that is only a hangul filler', async () => {
    const { setter, id } = await draft({ source: 'ㅤ' });
    await expectBlocked(approve(setter, id), '근거의 출처');
  });

  test('blocks choices that differ only by a zero width space (V2a)', async () => {
    const { setter, id } = await draft({ choices: ['서울', '서울​', '부산', '대구'] });
    await expectBlocked(approve(setter, id), '선택지');
  });

  test('blocks choices that differ only by full width form (V2b)', async () => {
    const { setter, id } = await draft({ choices: ['Ａ', 'A', 'B', 'C'] });
    await expectBlocked(approve(setter, id), '선택지');
  });

  test('blocks evidence with no letter or digit (V4b)', async () => {
    const { setter, id } = await draft({ evidence: '.' });
    await expectBlocked(approve(setter, id), '근거 문장');
  });

  // 지우기는 자료와 근거 문장 양쪽에 똑같이 써야 한다. 한쪽에만 쓰면 아래 두 정상 승인이 막힌다.
  test('approves when only the source has a zero width space', async () => {
    const { setter, id } = await draft({ evidence: '근거 문장입니다.' }, '근거​ 문장입니다. 다른 문장도 있습니다.');
    expect((await approve(setter, id)).error).toBeNull();
    expect(await approved(id)).toBe(true);
  });

  test('approves when only the evidence has a zero width space (V4c)', async () => {
    const { setter, id } = await draft({ evidence: '근거​ 문장입니다.' });
    expect((await approve(setter, id)).error).toBeNull();
    expect(await approved(id)).toBe(true);
  });

  test('stored text keeps the original characters', async () => {
    const { id } = await draft({ choices: ['Ａ', 'B', 'C', 'D'], body: '가​나' });
    const { data } = await admin().from('qz_questions').select('body, choices').eq('id', id).single();
    expect(data).toEqual({ body: '가​나', choices: ['Ａ', 'B', 'C', 'D'] });
  });

  // 해결하지 않기로 한 것(사용자 결정): 한 글자 근거 문장은 자료에 있으면 승인된다.
  test('single letter evidence that is in the source is still approved (V4a, not fixed)', async () => {
    const { setter, id } = await draft({ evidence: '근' });
    expect((await approve(setter, id)).error).toBeNull();
  });
});

describe('invalid input to qz_save_question', () => {
  test.each<[string, Q]>([
    ['blank body', { body: '   ' }],
    ['3 choices', { choices: ['가', '나', '다'] }],
    ['5 choices', { choices: ['가', '나', '다', '라', '마'] }],
    ['blank choice', { choices: ['가', '', '다', '라'] }],
    ['correct 0', { correct: 0 }],
    ['correct 5', { correct: 5 }],
    ['unknown origin', { origin: 'robot' }],
  ])('blocks %s', async (_n, o) => {
    const setter = await asUser('setterA');
    const contestId = await makeContest(setter);
    await expectBlocked(saveQuestion(setter, contestId, o));
  });

  test('html and script text is stored as plain text', async () => {
    const { id } = await draft({ body: '<script>alert(1)</script> <b>굵게</b>' });
    const { data } = await admin().from('qz_questions').select('body').eq('id', id).single();
    expect(data!.body).toBe('<script>alert(1)</script> <b>굵게</b>');
  });
});

describe('source', () => {
  test('source change before start unapproves only broken ones', async () => {
    const setter = await asUser('setterA');
    const contestId = await makeContest(setter);
    await saveSource(setter, contestId, '문장A입니다. 문장B입니다.');
    const a = (await saveQuestion(setter, contestId, { evidence: '문장A입니다.' })).data as string;
    const b = (await saveQuestion(setter, contestId, { evidence: '문장B입니다.' })).data as string;
    await approve(setter, a);
    await approve(setter, b);
    const { data, error } = await saveSource(setter, contestId, '문장A입니다.');
    expect(error).toBeNull();
    expect(data).toBe(1);
    expect(await approved(a)).toBe(true);
    expect(await approved(b)).toBe(false);
  });

  test('source change that breaks nothing returns 0', async () => {
    const { setter, contestId, id } = await draft();
    await approve(setter, id);
    const { data } = await saveSource(setter, contestId, SOURCE + ' 한 문장 더.');
    expect(data).toBe(0);
    expect(await approved(id)).toBe(true);
  });

  test('source over 20000 characters is blocked', async () => {
    const setter = await asUser('setterA');
    const contestId = await makeContest(setter);
    await expectBlocked(saveSource(setter, contestId, '가'.repeat(20001)), '20,000');
  });

  test('source change after start is blocked', async () => {
    const { setter, contestId, id } = await draft();
    await approve(setter, id);
    await shiftContest(contestId, 11);
    await expectBlocked(saveSource(setter, contestId, '바뀐 자료입니다.'), '시작한 대회는 자료를 바꿀 수 없습니다');
    const { data } = await admin().from('qz_sources').select('body').eq('contest_id', contestId).single();
    expect(data!.body).toBe(SOURCE);
    expect(await approved(id)).toBe(true);
  });
});

describe('after start', () => {
  test.each(['save', 'delete', 'approve'])('%s after start is blocked', async (kind) => {
    const { setter, contestId, id } = await draft();
    await shiftContest(contestId, 11);
    if (kind === 'save') await expectBlocked(saveQuestion(setter, contestId, { body: '시작 뒤' }), '시작한 대회는 문항을 저장할 수 없습니다');
    if (kind === 'delete') await expectBlocked(setter.rpc('qz_delete_question', { p_id: id }), '시작한 대회는 문항을 지울 수 없습니다');
    if (kind === 'approve') await expectBlocked(approve(setter, id), '시작한 대회는 문항을 승인할 수 없습니다');
    const { data } = await admin().from('qz_questions').select('body,approved').eq('id', id).single();
    expect(data).toEqual({ body: '본문', approved: false });
  });

  test('editing an approved question after start is blocked and it stays approved', async () => {
    const { setter, contestId, id } = await draft();
    await approve(setter, id);
    await shiftContest(contestId, 11);
    await expectBlocked(saveQuestion(setter, contestId, { id, body: '시작 뒤 고침' }), '시작한 대회는 문항을 저장할 수 없습니다');
    expect(await approved(id)).toBe(true);
  });
});

describe('who may write', () => {
  test('other setter cannot touch questions or source', async () => {
    const { contestId, id } = await draft();
    const other = await asUser('setterB');
    await expectBlocked(saveQuestion(other, contestId, { body: '남의 대회' }), '내 대회');
    await expectBlocked(saveQuestion(other, contestId, { id, body: '남의 문항' }), '내 대회');
    await expectBlocked(saveSource(other, contestId, '남의 자료'), '내 대회');
    await expectBlocked(other.rpc('qz_delete_question', { p_id: id }), '내 대회');
    await expectBlocked(approve(other, id), '내 대회');
    const { data } = await admin().from('qz_questions').select('body').eq('id', id).single();
    expect(data!.body).toBe('본문');
  });

  test('a question id from another contest cannot be edited through my own contest', async () => {
    const { id } = await draft();
    const other = await asUser('setterB');
    const mine = await makeContest(other);
    await expectBlocked(saveQuestion(other, mine, { id, body: '다른 대회 문항 가로채기' }));
    const { data } = await admin().from('qz_questions').select('body,contest_id').eq('id', id).single();
    expect(data!.body).toBe('본문');
  });

  test('player and norole cannot save, approve or delete', async () => {
    const { contestId, id } = await draft();
    for (const key of ['playerA', 'norole'] as const) {
      const c = await asUser(key);
      await expectBlocked(saveQuestion(c, contestId, { body: key }));
      await expectBlocked(saveSource(c, contestId, key));
      await expectBlocked(approve(c, id));
      await expectBlocked(c.rpc('qz_delete_question', { p_id: id }));
    }
  });

  test('anon cannot execute the write functions', async () => {
    const { contestId, id } = await draft();
    const anon = anonClient();
    expect((await saveQuestion(anon, contestId)).error).not.toBeNull();
    expect((await saveSource(anon, contestId, 'x')).error).not.toBeNull();
    expect((await approve(anon, id)).error).not.toBeNull();
    expect((await anon.rpc('qz_delete_question', { p_id: id })).error).not.toBeNull();
  });

  test('unknown question is blocked', async () => {
    const setter = await asUser('setterA');
    await expectBlocked(approve(setter, crypto.randomUUID()), '찾을 수 없');
  });
});

describe('who may read', () => {
  test('owner reads own questions and source', async () => {
    const { setter, contestId, id } = await draft();
    const q = await setter.from('qz_questions').select('id,correct_choice').eq('id', id);
    expect(q.data).toHaveLength(1);
    const s = await setter.from('qz_sources').select('body').eq('contest_id', contestId);
    expect(s.data).toHaveLength(1);
  });

  test('player, other setter, norole and anon cannot read qz_questions or qz_sources', async () => {
    const { contestId, id } = await draft();
    const clients: Client[] = [anonClient(), await asUser('playerA'), await asUser('setterB'), await asUser('norole')];
    for (const c of clients) {
      await expectDenied(c.from('qz_questions').select('*').eq('id', id));
      await expectDenied(c.from('qz_sources').select('*').eq('contest_id', contestId));
    }
  });
});

describe('direct table writes', () => {
  test('approved cannot be set by direct update', async () => {
    const { setter, id } = await draft({ evidence: '자료에 없는 문장입니다.' });
    const { error } = await setter.from('qz_questions').update({ approved: true }).eq('id', id);
    expect(error).not.toBeNull();
    expect(await approved(id)).toBe(false);
  });

  test('a question cannot be inserted already approved', async () => {
    const setter = await asUser('setterA');
    const contestId = await makeContest(setter);
    const { error } = await setter.from('qz_questions').insert({
      contest_id: contestId, body: '직접', choices: ['가', '나', '다', '라'], correct_choice: 1, approved: true,
    });
    expect(error).not.toBeNull();
    const { data } = await admin().from('qz_questions').select('id').eq('contest_id', contestId);
    expect(data).toHaveLength(0);
  });

  test('a question cannot be deleted directly', async () => {
    const { setter, id } = await draft();
    await setter.from('qz_questions').delete().eq('id', id);
    const { data } = await admin().from('qz_questions').select('id').eq('id', id);
    expect(data).toHaveLength(1);
  });
});
