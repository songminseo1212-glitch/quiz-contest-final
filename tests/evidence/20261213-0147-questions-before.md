> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
```
6938a08 docs: 배포 앱에서 한국 시각 저장 확인(공고 2.6.10항), 시험 대회 3개 정리 기록
$ npx vitest run tests/db/questions.test.ts

 RUN  v5.1.2 D:/2601947_송민서/quiz-final

 ❯ tests/db/questions.test.ts (49 tests | 48 failed) 3975ms
   ❯ save and approve (23)
     × saved question starts as draft 467ms
     × keeps criterion, evidence, source and origin 78ms
     × approves a valid draft 82ms
     × approves without criterion when there is no superlative (F5-2) 72ms
     × blocks superlative 가장 in body without criterion 89ms
     × blocks superlative 최초 in body without criterion 74ms
     × blocks superlative 최고 in body without criterion 67ms
     × blocks superlative 제일 in body without criterion 87ms
     × blocks superlative 최대 in body without criterion 66ms
     × blocks superlative 최소 in body without criterion 68ms
     × approves superlative in body when criterion is given 86ms
     × blocks superlative in a choice without criterion 76ms
     × blocks evidence not in source 59ms
     × blocks blank evidence 59ms
     × blocks when source is empty 69ms
     × approves evidence that differs only in whitespace 56ms
     × blocks evidence that differs in characters 78ms
     × blocks blank evidence_source 95ms
     × blocks duplicate choices ignoring case and spaces 99ms
     × editing approved question returns it to draft 57ms
     × editing keeps the original origin 45ms
     × delete removes the question 60ms
     × approving more than 20 is not blocked (F5-10) 52ms
   ❯ invalid input to qz_save_question (8)
     × blocks blank body 72ms
     × blocks 3 choices 57ms
     × blocks 5 choices 68ms
     × blocks blank choice 50ms
     × blocks correct 0 77ms
     × blocks correct 5 52ms
     × blocks unknown origin 38ms
     × html and script text is stored as plain text 83ms
   ❯ source (4)
     × source change before start unapproves only broken ones 200ms
     × source change that breaks nothing returns 0 59ms
     × source over 20000 characters is blocked 112ms
     × source change after start is blocked 63ms
   ❯ after start (4)
     × save after start is blocked 66ms
     × delete after start is blocked 65ms
     × approve after start is blocked 54ms
     × editing an approved question after start is blocked and it stays approved 61ms
   ❯ who may write (5)
     × other setter cannot touch questions or source 58ms
     × a question id from another contest cannot be edited through my own contest 62ms
     × player and norole cannot save, approve or delete 64ms
     × anon cannot execute the write functions 53ms
     × unknown question is blocked 38ms
   ❯ who may read (2)
     × owner reads own questions and source 43ms
     × player, other setter, norole and anon cannot read qz_questions or qz_sources 54ms
   ❯ direct table writes (3)
     × approved cannot be set by direct update 58ms
     × a question cannot be deleted directly 63ms

⎯⎯⎯⎯⎯⎯ Failed Tests 48 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/db/questions.test.ts > save and approve > saved question starts as draft
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:67:20

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > keeps criterion, evidence, source and origin
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:72:20

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > approves a valid draft
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:78:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > approves without criterion when there is no superlative (F5-2)
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:84:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > blocks superlative 가장 in body without criterion
 FAIL  tests/db/questions.test.ts > save and approve > blocks superlative 최초 in body without criterion
 FAIL  tests/db/questions.test.ts > save and approve > blocks superlative 최고 in body without criterion
 FAIL  tests/db/questions.test.ts > save and approve > blocks superlative 제일 in body without criterion
 FAIL  tests/db/questions.test.ts > save and approve > blocks superlative 최대 in body without criterion
 FAIL  tests/db/questions.test.ts > save and approve > blocks superlative 최소 in body without criterion
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:89:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > approves superlative in body when criterion is given
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:95:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > blocks superlative in a choice without criterion
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:100:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > blocks evidence not in source
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:105:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > blocks blank evidence
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:110:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > blocks when source is empty
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_question with parameters p_body, p_choices, p_contest_id, p_correct_choice, p_criterion, p_evidence, p_evidence_source, p_id, p_origin or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_question(p_body, p_choices, p_contest_id, p_correct_choice, p_criterion, p_evidence, p_evidence_source, p_id, p_origin) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:59:17
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
       |                 ^
     60|   return { setter, contestId, id: data as string };
     61| }
 ❯ tests/db/questions.test.ts:115:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > approves evidence that differs only in whitespace
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:120:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > blocks evidence that differs in characters
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:125:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > blocks blank evidence_source
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:130:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > blocks duplicate choices ignoring case and spaces
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:135:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > editing approved question returns it to draft
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:140:39

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > editing keeps the original origin
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:149:39

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > delete removes the question
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:156:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[17/35]⎯

 FAIL  tests/db/questions.test.ts > save and approve > approving more than 20 is not blocked (F5-10)
Error: 자료 저장 실패: Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache
 ❯ addQuestions tests/db/helpers.ts:108:24
    106|   const sentences = Array.from({ length: n }, (_, i) => `시험 근거 문장 ${i …
    107|   const src = await setter.rpc('qz_save_source', { p_contest_id: conte…
    108|   if (src.error) throw new Error(`자료 저장 실패: ${src.error.message}`);
       |                        ^
    109|   const ids: string[] = [];
    110|   for (let i = 0; i < n; i++) {
 ❯ tests/db/questions.test.ts:165:17

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[18/35]⎯

 FAIL  tests/db/questions.test.ts > invalid input to qz_save_question > blocks blank body
 FAIL  tests/db/questions.test.ts > invalid input to qz_save_question > blocks 3 choices
 FAIL  tests/db/questions.test.ts > invalid input to qz_save_question > blocks 5 choices
 FAIL  tests/db/questions.test.ts > invalid input to qz_save_question > blocks blank choice
 FAIL  tests/db/questions.test.ts > invalid input to qz_save_question > blocks correct 0
 FAIL  tests/db/questions.test.ts > invalid input to qz_save_question > blocks correct 5
 FAIL  tests/db/questions.test.ts > invalid input to qz_save_question > blocks unknown origin
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_save_question(p_body, p_choices, p_contest_id, p_correct_choice, p_criterion, p_evidence, p_evidence_source, p_id, p_origin) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:182:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[19/35]⎯

 FAIL  tests/db/questions.test.ts > invalid input to qz_save_question > html and script text is stored as plain text
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:186:20

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[20/35]⎯

 FAIL  tests/db/questions.test.ts > source > source change before start unapproves only broken ones
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ tests/db/questions.test.ts:202:19
    200|     await approve(setter, b);
    201|     const { data, error } = await saveSource(setter, contestId, '문장A입니…
    202|     expect(error).toBeNull();
       |                   ^
    203|     expect(data).toBe(1);
    204|     expect(await approved(a)).toBe(true);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[21/35]⎯

 FAIL  tests/db/questions.test.ts > source > source change that breaks nothing returns 0
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:209:39

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[22/35]⎯

 FAIL  tests/db/questions.test.ts > source > source over 20000 characters is blocked
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:219:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[23/35]⎯

 FAIL  tests/db/questions.test.ts > source > source change after start is blocked
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:223:39

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[24/35]⎯

 FAIL  tests/db/questions.test.ts > after start > save after start is blocked
 FAIL  tests/db/questions.test.ts > after start > delete after start is blocked
 FAIL  tests/db/questions.test.ts > after start > approve after start is blocked
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:235:39

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[25/35]⎯

 FAIL  tests/db/questions.test.ts > after start > editing an approved question after start is blocked and it stays approved
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:245:39

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[26/35]⎯

 FAIL  tests/db/questions.test.ts > who may write > other setter cannot touch questions or source
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:255:31

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[27/35]⎯

 FAIL  tests/db/questions.test.ts > who may write > a question id from another contest cannot be edited through my own contest
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:267:20

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[28/35]⎯

 FAIL  tests/db/questions.test.ts > who may write > player and norole cannot save, approve or delete
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:276:31

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[29/35]⎯

 FAIL  tests/db/questions.test.ts > who may write > anon cannot execute the write functions
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:287:31

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[30/35]⎯

 FAIL  tests/db/questions.test.ts > who may write > unknown question is blocked
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_approve_question(p_id) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:297:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[31/35]⎯

 FAIL  tests/db/questions.test.ts > who may read > owner reads own questions and source
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:303:39

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[32/35]⎯

 FAIL  tests/db/questions.test.ts > who may read > player, other setter, norole and anon cannot read qz_questions or qz_sources
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:311:31

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[33/35]⎯

 FAIL  tests/db/questions.test.ts > direct table writes > approved cannot be set by direct update
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:322:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[34/35]⎯

 FAIL  tests/db/questions.test.ts > direct table writes > a question cannot be deleted directly
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_save_source with parameters p_body, p_contest_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_save_source(p_body, p_contest_id) in the schema cache",
}

 ❯ draft tests/db/questions.test.ts:57:82
     55|   const setter = await asUser('setterA');
     56|   const contestId = await makeContest(setter);
     57|   if (source !== '') expect((await saveSource(setter, contestId, sourc…
       |                                                                                  ^
     58|   const { data, error } = await saveQuestion(setter, contestId, o);
     59|   expect(error).toBeNull();
 ❯ tests/db/questions.test.ts:340:28

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[35/35]⎯


 Test Files  1 failed (1)
      Tests  48 failed | 1 passed (49)
   Start at  01:47:25
   Duration  4.41s (tests 95%, import 3%, transform 2%)

```
