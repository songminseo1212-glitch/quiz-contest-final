// 2026-12-13 02:30 KST
// 응시 화면을 벗어난 것을 센다(공고 2.2절 8번, DESIGN 7장). 막지 않고 알리기만 한다.
// 한 번 떠날 때 visibilitychange(hidden)와 blur가 둘 다 와도 1번만 센다. 돌아오면(visible 또는 focus) 다음 이탈을 셀 준비를 한다.
type Listener = (e: Event) => void;

export type LeaveTarget = {
  doc: {
    visibilityState: string;
    addEventListener(type: string, l: Listener): void;
    removeEventListener(type: string, l: Listener): void;
  };
  win: {
    addEventListener(type: string, l: Listener): void;
    removeEventListener(type: string, l: Listener): void;
  };
};

// 해제 함수를 돌려준다.
export function createLeaveTracker(target: LeaveTarget, onLeave: () => void): () => void {
  const { doc, win } = target;
  let away = false;

  const left = () => {
    if (away) return;
    away = true;
    onLeave();
  };
  const back = () => {
    away = false;
  };

  const onVisibility: Listener = () => (doc.visibilityState === 'hidden' ? left() : back());

  doc.addEventListener('visibilitychange', onVisibility);
  win.addEventListener('blur', left);
  win.addEventListener('focus', back);
  return () => {
    doc.removeEventListener('visibilitychange', onVisibility);
    win.removeEventListener('blur', left);
    win.removeEventListener('focus', back);
  };
}
