// 2026-12-13 01:57 KST
'use client';
// 그 대회의 출제자가 시작 전에 보는 구역(DESIGN 7장): 대회 고치기, 자료, 문항 넣기 양식 1개, 초안 카드, 승인한 문항 카드.
// 모든 동작의 결과는 이 화면의 result 1개에 보인다. 검사는 DB 함수가 하고, 여기는 값을 모아 Server Action에 넘긴다.
import { useRef, useState, useTransition } from 'react';
import { updateContest } from '@/app/actions/contests';
import { aiDraft, approveQuestion, deleteQuestion, saveQuestion, saveSource, type SetterResult } from '@/app/actions/questions';
import ResultBox from '@/components/ResultBox';
import { toKstInput } from '@/lib/kst';

export type QuestionRow = {
  id: string;
  body: string;
  choices: string[];
  correct_choice: number;
  criterion: string;
  evidence: string;
  evidence_source: string;
  origin: 'manual' | 'ai';
  approved: boolean;
};

type Fields = {
  body: string;
  choices: string[];
  correct: string;
  criterion: string;
  evidence: string;
  evidenceSource: string;
};

const EMPTY: Fields = { body: '', choices: ['', '', '', ''], correct: '1', criterion: '', evidence: '', evidenceSource: '' };

const box = 'border px-2 py-1 text-sm';
const btn = 'border px-3 py-1 text-sm';

export default function SetterPanel({
  contest,
  source,
  questions,
}: {
  contest: { id: string; title: string; starts_at: string; ends_at: string };
  source: string;
  questions: QuestionRow[];
}) {
  const [result, setResult] = useState('');
  const [pending, startTransition] = useTransition();
  // 처리 중에 다시 누르면 같은 요청이 두 번 가므로, 렌더를 기다리지 않는 표시를 따로 둔다. disabled는 쓰지 않는다(DESIGN 7장).
  const busy = useRef(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [sourceText, setSourceText] = useState(source);
  const [editing, setEditing] = useState<QuestionRow | null>(null);
  const [f, setF] = useState<Fields>(EMPTY);

  function run(job: () => Promise<{ result: string }>, onDone?: (r: { result: string }) => void) {
    if (busy.current) return;
    busy.current = true;
    setResult('');
    startTransition(async () => {
      try {
        const r = await job();
        setResult(r.result);
        onDone?.(r);
      } finally {
        busy.current = false;
      }
    });
  }

  const drafts = questions.filter((q) => !q.approved);
  const approvedQuestions = questions.filter((q) => q.approved);

  function load(q: QuestionRow) {
    setEditing(q);
    setF({
      body: q.body,
      choices: [...q.choices],
      correct: String(q.correct_choice),
      criterion: q.criterion,
      evidence: q.evidence,
      evidenceSource: q.evidence_source,
    });
  }

  function clearForm() {
    setEditing(null);
    setF(EMPTY);
  }

  // 양식에 불러와 고치던 문항을 지우면 양식도 비운다. 그렇지 않으면 이미 없는 문항을 고치려 하게 된다.
  function onDelete(q: QuestionRow) {
    run(
      () => deleteQuestion(contest.id, q.id),
      (r) => {
        if ((r as SetterResult).ok && editing?.id === q.id) clearForm();
      },
    );
  }

  function onSaveQuestion() {
    run(
      () =>
        saveQuestion({
          contestId: contest.id,
          id: editing?.id ?? null,
          body: f.body,
          choices: f.choices,
          correct: Number(f.correct),
          criterion: f.criterion,
          evidence: f.evidence,
          evidenceSource: f.evidenceSource,
          origin: editing?.origin ?? 'manual',
          sourceText,
        }),
      (r) => {
        if ((r as SetterResult).ok) clearForm();
      },
    );
  }

  return (
    <section className="flex flex-col gap-6" aria-label="출제자 구역">
      <ResultBox text={pending ? '' : result} />

      <form
        className="flex max-w-sm flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          run(() => updateContest({ result: '' }, fd));
        }}
      >
        <h2 className="font-semibold">대회 고치기</h2>
        <input type="hidden" name="id" value={contest.id} />
        <label className="flex flex-col text-sm">
          제목
          <input name="title" defaultValue={contest.title} className={box} />
        </label>
        <label className="flex flex-col text-sm">
          시작 시각(한국 시각)
          <input name="starts_at" type="datetime-local" defaultValue={toKstInput(contest.starts_at)} className={box} />
        </label>
        <label className="flex flex-col text-sm">
          종료 시각(한국 시각)
          <input name="ends_at" type="datetime-local" defaultValue={toKstInput(contest.ends_at)} className={box} />
        </label>
        <button type="submit" className={btn} aria-busy={pending}>
          대회 고치기
        </button>
      </form>

      <div className="flex max-w-xl flex-col gap-2">
        <h2 className="font-semibold">자료</h2>
        <p className="text-sm">문항의 근거가 될 글을 붙여 넣으세요. 근거 문장은 이 글에서 그대로 따와야 승인됩니다.</p>
        <textarea
          data-testid="source-text"
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          rows={8}
          className={box}
        />
        <button
          type="button"
          data-testid="source-save"
          className={btn}
          aria-busy={pending}
          onClick={() => run(() => saveSource(contest.id, sourceText))}
        >
          자료 저장
        </button>
        <button
          type="button"
          data-testid="ai-draft"
          className={btn}
          aria-busy={pending}
          onClick={() =>
            run(
              () => aiDraft(contest.id, sourceText),
              (r) => {
                // 만들지 못하면 직접 입력할 칸으로 포커스를 옮긴다(공고 2.5절).
                if (!(r as SetterResult).ok) bodyRef.current?.focus();
              },
            )
          }
        >
          AI로 초안 만들기
        </button>
      </div>

      <form
        className="flex max-w-xl flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSaveQuestion();
        }}
      >
        <h2 className="font-semibold">{editing ? '문항 고치기' : '문항 넣기'}</h2>
        <label className="flex flex-col text-sm">
          본문
          <textarea
            data-testid="question-body"
            ref={bodyRef}
            value={f.body}
            onChange={(e) => setF({ ...f, body: e.target.value })}
            rows={3}
            className={box}
          />
        </label>
        {[0, 1, 2, 3].map((i) => (
          <label key={i} className="flex flex-col text-sm">
            선택지 {i + 1}
            <input
              data-testid={`question-choice-${i + 1}`}
              value={f.choices[i]}
              onChange={(e) => setF({ ...f, choices: f.choices.map((c, j) => (j === i ? e.target.value : c)) })}
              className={box}
            />
          </label>
        ))}
        <label className="flex flex-col text-sm">
          정답(선택지 번호)
          <select
            data-testid="question-correct"
            value={f.correct}
            onChange={(e) => setF({ ...f, correct: e.target.value })}
            className={box}
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={String(n)}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          판단 기준(본문이나 선택지에 가장, 최초, 최고, 제일, 최대, 최소가 있으면 필요함)
          <input
            data-testid="question-criterion"
            value={f.criterion}
            onChange={(e) => setF({ ...f, criterion: e.target.value })}
            className={box}
          />
        </label>
        <label className="flex flex-col text-sm">
          근거 문장(자료에서 그대로 따옴)
          <textarea
            data-testid="question-evidence"
            value={f.evidence}
            onChange={(e) => setF({ ...f, evidence: e.target.value })}
            rows={2}
            className={box}
          />
        </label>
        <label className="flex flex-col text-sm">
          근거의 출처
          <input
            data-testid="question-evidence-source"
            value={f.evidenceSource}
            onChange={(e) => setF({ ...f, evidenceSource: e.target.value })}
            className={box}
          />
        </label>
        <div className="flex gap-2">
          <button type="submit" data-testid="question-save" className={btn} aria-busy={pending}>
            문항 저장
          </button>
          {editing && (
            <button type="button" className={btn} onClick={clearForm}>
              고치기 취소
            </button>
          )}
        </div>
      </form>

      <div className="flex max-w-xl flex-col gap-3">
        <h2 className="font-semibold">초안({drafts.length}개)</h2>
        {drafts.length === 0 && <p className="text-sm">초안이 없습니다.</p>}
        <ul className="flex flex-col gap-3">
          {drafts.map((q) => (
            <Card key={q.id} q={q}>
              <button
                type="button"
                data-testid="question-approve"
                className={btn}
                aria-busy={pending}
                onClick={() => run(() => approveQuestion(contest.id, q.id))}
              >
                승인
              </button>
              <button type="button" className={btn} onClick={() => load(q)}>
                고치기
              </button>
              <button type="button" className={btn} onClick={() => onDelete(q)}>
                지우기
              </button>
            </Card>
          ))}
        </ul>

        <h2 className="mt-3 font-semibold">승인한 문항({approvedQuestions.length}개)</h2>
        {approvedQuestions.length === 0 && <p className="text-sm">승인한 문항이 없습니다.</p>}
        <ul className="flex flex-col gap-3">
          {approvedQuestions.map((q) => (
            <Card key={q.id} q={q}>
              <button type="button" className={btn} onClick={() => load(q)}>
                고치기
              </button>
              <button type="button" className={btn} onClick={() => onDelete(q)}>
                지우기
              </button>
            </Card>
          ))}
        </ul>
      </div>
    </section>
  );
}

// 문항 카드 1개. 본문은 글자로 보인다(입력 칸의 값이 아님). 다른 문항의 글은 넣지 않는다.
function Card({ q, children }: { q: QuestionRow; children: React.ReactNode }) {
  return (
    <li className="border p-3 text-sm">
      <p className="font-medium">{q.body}</p>
      <ol className="mt-1 list-decimal pl-5">
        {q.choices.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ol>
      <p className="mt-1">정답: {q.correct_choice}번</p>
      {q.criterion && <p>판단 기준: {q.criterion}</p>}
      <p>근거 문장: {q.evidence}</p>
      <p>근거의 출처: {q.evidence_source}</p>
      <p>만든 방식: {q.origin === 'ai' ? 'AI 초안' : '직접 입력'}</p>
      <div className="mt-2 flex gap-2">{children}</div>
    </li>
  );
}
