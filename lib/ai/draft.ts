// 2026-12-13 02:47 KST
// AI 문항 초안: OpenRouter에 자료를 보내 초안을 받고, 받은 것을 검사한다(공고 2.5절, DESIGN 9장).
// 서버에서만 부른다. 키는 요청 머리글에만 쓰고 프롬프트에는 넣지 않는다.
export type DraftInput = {
  body: string;
  choices: [string, string, string, string];
  correct_choice: 1 | 2 | 3 | 4;
  criterion: string;
  evidence: string;
};

const MAX_DRAFTS = 3;
const URL = 'https://openrouter.ai/api/v1/chat/completions';

function text(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v : null;
}

function parseOne(v: unknown): DraftInput {
  if (typeof v !== 'object' || v === null) throw new Error('초안이 객체가 아님');
  const d = v as Record<string, unknown>;
  const body = text(d.body);
  const evidence = text(d.evidence);
  if (!body || !evidence) throw new Error('본문이나 근거가 비어 있음');
  if (!Array.isArray(d.choices) || d.choices.length !== 4) throw new Error('선택지가 4개가 아님');
  const choices = d.choices.map(text);
  if (choices.some((c) => c === null)) throw new Error('빈 선택지가 있음');
  const correct = d.correct_choice;
  if (typeof correct !== 'number' || !Number.isInteger(correct) || correct < 1 || correct > 4) {
    throw new Error('정답 번호가 1에서 4가 아님');
  }
  const criterion = typeof d.criterion === 'string' ? d.criterion : '';
  return { body, choices: choices as DraftInput['choices'], correct_choice: correct as DraftInput['correct_choice'], criterion, evidence };
}

// 모델이 붙이는 ```json 울타리를 벗기고 해석한다. 하나라도 어긋나면 전체를 버린다(일부만 쓰지 않음). 3개를 넘으면 앞의 3개만 쓴다.
export function parseDrafts(raw: string): DraftInput[] {
  const stripped = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const parsed: unknown = JSON.parse(stripped);
  const list = Array.isArray(parsed) ? parsed : (parsed as { drafts?: unknown } | null)?.drafts;
  if (!Array.isArray(list) || list.length === 0) throw new Error('초안이 없음');
  const drafts = list.map(parseOne);
  return drafts.slice(0, MAX_DRAFTS);
}

const SYSTEM = [
  '당신은 퀴즈 출제를 돕는 도우미입니다. 사용자가 준 자료만 보고 객관식 문항 초안을 만듭니다.',
  `문항은 최대 ${MAX_DRAFTS}개입니다. 반드시 JSON 배열만 답하고, 다른 글은 쓰지 않습니다. 배열의 각 원소는 다음 키를 가집니다.`,
  '- body: 문항 본문(문자열)',
  '- choices: 선택지 4개(문자열 4개)',
  '- correct_choice: 정답 번호(1에서 4 사이의 정수)',
  '- criterion: 정답을 판단하는 기준(한 문장)',
  '- evidence: 자료에서 한 글자도 바꾸지 않고 그대로 따온 근거 문장',
  '근거 문장은 자료에 실제로 있는 문장을 복사해야 하며, 요약하거나 고쳐 쓰면 안 됩니다.',
].join('\n');

export async function requestDrafts(
  source: string,
  opts: { apiKey: string; model: string; timeoutMs?: number; fetchImpl?: typeof fetch },
): Promise<DraftInput[]> {
  if (!opts.apiKey) throw new Error('OpenRouter 키가 없음');
  if (!opts.model) throw new Error('OpenRouter 모델이 없음');
  if (source.trim() === '') throw new Error('자료가 비어 있음');
  const fetchImpl = opts.fetchImpl ?? fetch;
  const timeoutMs = opts.timeoutMs ?? 50000;

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('OpenRouter 응답 시간 초과'));
    }, timeoutMs);
  });

  const call = (async () => {
    const res = await fetchImpl(URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${opts.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: opts.model,
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: `자료:\n${source}` },
        ],
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`OpenRouter 응답 ${res.status}`);
    const json = (await res.json()) as { choices?: { message?: { content?: unknown } }[] };
    const content = json.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('OpenRouter 답에 글이 없음');
    return parseDrafts(content);
  })();

  try {
    return await Promise.race([call, timeout]);
  } finally {
    clearTimeout(timer);
    // 시간 초과로 먼저 끝났다면 call의 늦은 거부가 처리되지 않은 거부로 남지 않게 한다.
    call.catch(() => {});
  }
}
