// 2026-12-13 02:28 KST
// 화면 이탈 세기(공고 2.2절 8번, DESIGN 7장). 한 번 떠날 때 visibilitychange와 blur가 둘 다 와도 1번만 센다.
// jsdom이 설치돼 있지 않아, 노드의 EventTarget으로 문서와 창을 흉내 낸다.
import { describe, expect, test } from 'vitest';
import { createLeaveTracker } from '@/lib/leave';

function fakeEnv() {
  const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' as 'visible' | 'hidden' });
  const win = new EventTarget();
  return {
    doc,
    win,
    hide() {
      doc.visibilityState = 'hidden';
      doc.dispatchEvent(new Event('visibilitychange'));
    },
    show() {
      doc.visibilityState = 'visible';
      doc.dispatchEvent(new Event('visibilitychange'));
    },
    blur: () => win.dispatchEvent(new Event('blur')),
    focus: () => win.dispatchEvent(new Event('focus')),
  };
}

function track() {
  const env = fakeEnv();
  let count = 0;
  const stop = createLeaveTracker({ doc: env.doc, win: env.win }, () => count++);
  return { env, stop, count: () => count };
}

describe('createLeaveTracker', () => {
  test('hidden then blur counts once', () => {
    const t = track();
    t.env.hide();
    t.env.blur();
    expect(t.count()).toBe(1);
  });

  test('blur then hidden counts once', () => {
    const t = track();
    t.env.blur();
    t.env.hide();
    expect(t.count()).toBe(1);
  });

  test('counts again after returning', () => {
    const t = track();
    t.env.hide();
    t.env.blur();
    t.env.show();
    t.env.focus();
    t.env.hide();
    t.env.blur();
    expect(t.count()).toBe(2);
  });

  test('blur only, then focus, then blur again counts twice', () => {
    const t = track();
    t.env.blur();
    t.env.focus();
    t.env.blur();
    expect(t.count()).toBe(2);
  });

  test('hidden, visible, hidden counts twice', () => {
    const t = track();
    t.env.hide();
    t.env.show();
    t.env.hide();
    expect(t.count()).toBe(2);
  });

  test('does not count while away until the user returns', () => {
    const t = track();
    t.env.hide();
    t.env.blur();
    t.env.blur();
    t.env.hide();
    expect(t.count()).toBe(1);
  });

  test('becoming visible or focused alone does not count', () => {
    const t = track();
    t.env.show();
    t.env.focus();
    expect(t.count()).toBe(0);
  });

  test('cleanup removes listeners', () => {
    const t = track();
    t.stop();
    t.env.hide();
    t.env.blur();
    t.env.show();
    t.env.focus();
    t.env.blur();
    expect(t.count()).toBe(0);
  });
});
