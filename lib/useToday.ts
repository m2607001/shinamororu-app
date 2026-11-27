"use client";

import { useSyncExternalStore } from "react";

/** 日付が変わったら知らせる：0時ちょうどのタイマー＋画面に戻ってきたとき
 *  （スリープ中やバックグラウンドではタイマーが遅れることがあるので、戻ったときにも確かめる） */
const subscribe = (cb: () => void) => {
  let timer: number | undefined;
  const schedule = () => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    timer = window.setTimeout(() => {
      cb();
      schedule();
    }, next.getTime() - now.getTime() + 500);
  };
  schedule();
  const onVisible = () => {
    if (document.visibilityState === "visible") cb();
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("focus", onVisible);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("focus", onVisible);
  };
};
const getSnapshot = () => new Date().toDateString();
const getServerSnapshot = () => null;

/** クライアントでのみ今日の日付を返す（サーバー描画時は null）。ハイドレーションずれを防ぐ。
 *  開きっぱなしでも日付が変わると更新される。 */
export function useToday(): Date | null {
  const key = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return key ? new Date(key) : null;
}
