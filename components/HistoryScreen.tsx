"use client";

import { useState } from "react";
import { WEEKDAYS } from "@/lib/data";
import { dateKey, type Records } from "@/lib/store";
import { Modal } from "./Modal";

type Props = {
  records: Records | null;
  today: Date | null;
  /** やることリストの項目を「できた」にする（key = その項目が入っている日, at = 追加時刻） */
  onDone: (key: string, at: number) => void;
};

const daysAgo = (today: Date, n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d;
};

const whenLabel = (n: number) => (n === 0 ? "今日" : n === 1 ? "昨日" : `${n}日前`);

export function HistoryScreen({ records, today, onDone }: Props) {
  const days = records?.days ?? {};
  // 「できた！」の確認中の項目（できたにすると戻せないので、押しまちがい防止に一度聞く）
  const [confirm, setConfirm] = useState<{ key: string; at: number; icon: string; title: string } | null>(null);
  const scoreOn = (n: number) => (today ? (days[dateKey(daysAgo(today, n))]?.score ?? null) : null);

  // 全日ぶんの項目（どの日に入っているかの key つき）
  const entries = today
    ? Object.entries(days).flatMap(([key, d]) => {
        const n = Math.round((new Date(dateKey(today)).getTime() - new Date(key).getTime()) / 86400000);
        return d.log.map((l) => ({ ...l, key, when: whenLabel(n) }));
      })
    : [];

  // やることリスト：今日追加して、まだできていないもの（古い順＝先に追加したものが上）
  // 日付が変わるとリセット。前の日のできなかったものはリストには出さず、「できなかった」の数に入れる
  const todayKey = today ? dateKey(today) : null;
  const todos = entries.filter((l) => !l.done && l.key === todayKey).sort((a, b) => a.at - b.at);
  // できたこと：できた時刻の新しい順
  const logs = entries.filter((l) => l.done).sort((a, b) => (b.doneAt ?? b.at) - (a.doneAt ?? a.at));

  const doneCount = logs.length;
  const missedCount = entries.filter((l) => !l.done && l.key !== todayKey).length;
  const goodDays = Object.values(days).filter((d) => (d.score ?? 0) > 0).length;

  // 連続記録：今日（未記録なら昨日）からさかのぼって、スコア1以上が続いた日数
  let streak = 0;
  for (let n = scoreOn(0) == null ? 1 : 0; (scoreOn(n) ?? 0) > 0; n++) streak++;

  return (
    <>
      <h2>これまでの記録</h2>
      <p className="lead">やることをこなして、毎日を記録していこう。</p>

      <div className="card">
        <div className="sechead">
          <span className="sechead-title">📝 今日のやること</span>
          <span className="sechead-note">🌙 0時にリセット</span>
        </div>
        {todos.length === 0 ? (
          <p className="empty">
            やることはありません。
            <br />
            ガチャや提案で選んだことがここに入ります。
          </p>
        ) : (
          <div>
            {todos.map((l) => (
              <div className="todo" key={l.at + l.title}>
                <div className="ic">{l.icon}</div>
                <div className="body">
                  <div className="t">{l.title}</div>
                  <div className="s">{l.src}から</div>
                </div>
                <button
                  className="donebtn"
                  onClick={() => setConfirm({ key: l.key, at: l.at, icon: l.icon, title: l.title })}
                >
                  できた！
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="label">この7日間（ふりかえりの「はい」の数）</div>
        <div className="week">
          {[6, 5, 4, 3, 2, 1, 0].map((n) => {
            const v = scoreOn(n);
            const label = n === 0 ? "今日" : today ? WEEKDAYS[daysAgo(today, n).getDay()] : "";
            return (
              <div className="day" key={n}>
                {label}
                <div className={`cell lv${v ?? 0}`}>{v == null ? "−" : v}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="stats">
          <div className="stat">
            <div className="n">{doneCount}</div>
            <div className="l">できたこと</div>
          </div>
          <div className="stat">
            <div className="n">{missedCount}</div>
            <div className="l">できなかった</div>
          </div>
          <div className="stat">
            <div className="n">{goodDays}日</div>
            <div className="l">充実した日</div>
          </div>
          <div className="stat">
            <div className="n">{streak}日</div>
            <div className="l">連続記録</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="sechead done">✅ できたこと</div>
        {logs.length === 0 && (
          <p className="empty">
            まだ記録がありません。
            <br />
            やることリストで「できた！」を押すとここに残ります。
          </p>
        )}
        {logs.map((l) => (
          <div className="logitem" key={l.at + l.title}>
            <div className="ic">{l.icon}</div>
            <div className="body">
              <div className="t">{l.title}</div>
              <div className="s">
                {l.when}・{l.src}から
              </div>
            </div>
            <span className="badge b-done">できた</span>
          </div>
        ))}
      </div>
      <p className="proto">※記録はこの端末のブラウザに保存されます</p>

      {confirm && (
        <Modal onClose={() => setConfirm(null)}>
          <div className="icon">{confirm.icon}</div>
          <div className="title">{confirm.title}</div>
          <div className="ask">これを「できた」にしますか？</div>
          <div className="meta">※「できた」にすると、もとに戻せません</div>
          <button
            className="btn mint"
            onClick={() => {
              onDone(confirm.key, confirm.at);
              setConfirm(null);
            }}
          >
            できた！
          </button>
          <button className="btn ghost" onClick={() => setConfirm(null)}>
            まだやってない
          </button>
        </Modal>
      )}
    </>
  );
}
