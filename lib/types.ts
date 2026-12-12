// 2026-12-13 02:32 KST
// 읽기 함수(DESIGN 5.4절)가 돌려주는 행의 모양. 화면과 서버 쪽 읽기 코드가 함께 쓴다.
export type ContestSummary = {
  title: string;
  starts_at: string;
  ends_at: string;
  approved_count: number;
  db_now: string;
  my_attempt_id: string | null;
  // 로그인하지 않았으면 null
  my_state: 'none' | 'in_progress' | 'submitted' | null;
};

// qz_attempt_questions: 문항마다 한 행이고, 응시 전체의 값(started_at 등)이 행마다 같이 온다. 정답은 없다.
export type AttemptQuestion = {
  position: number;
  question_id: string;
  body: string;
  // no는 섞기 전 번호이고 제출할 때 이 번호를 보낸다.
  choices: { no: number; text: string }[];
  started_at: string;
  deadline: string;
  submitted: boolean;
  leave_count: number;
  db_now: string;
};

// qz_my_result: 문항마다 한 행이고, 점수와 공개 여부가 행마다 같이 온다. correct_choice_text는 공개 전에는 null이다.
export type MyResultRow = {
  score: number;
  is_late: boolean;
  elapsed: number;
  revealed: boolean;
  position: number;
  body: string;
  my_choice_text: string | null;
  correct_choice_text: string | null;
};

export type LeaderRow = { rank: number; display_name: string; score: number; elapsed: number };

export type AttemptListRow = {
  display_name: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  is_late: boolean | null;
  leave_count: number;
};
