"use client";

import { useState, type ReactNode } from "react";
import { GACHA_PER_DAY } from "@/lib/data";
import { Modal } from "./Modal";

type Step = { title: string; body: ReactNode; art: ReactNode };

const STEPS: Step[] = [
  {
    title: "① ジャンルをえらぶ",
    body: (
      <>
        やりたい気分のジャンルをタップしてね。
        <br />
        迷ったら「すべて」のままでOK！
      </>
    ),
    art: (
      <div className="chips tut-chips" aria-hidden>
        <span className="chip on">すべて</span>
        <span className="chip">インドア</span>
        <span className="chip">アウトドア</span>
        <span className="chip">リラックス</span>
      </div>
    ),
  },
  {
    title: "② ハンドルをタップしてまわす",
    body: (
      <>
        ガチャの下の<b>白いまるいハンドル</b>をタップすると、ガチャがまわってカプセルが出てくるよ。
      </>
    ),
    art: (
      <div className="tut-machine" aria-hidden>
        <div className="base">
          <div className="handle tut-handle" />
          <div className="turn">まわす</div>
          <div className="slot" />
        </div>
        <div className="tut-finger">👆</div>
      </div>
    ),
  },
  {
    title: "③ 出てきたことをやってみよう",
    body: (
      <>
        結果は「やることリストに追加」できるよ。
        <br />
        ガチャは<b>1日{GACHA_PER_DAY}回まで</b>。よく考えてまわしてね！
      </>
    ),
    art: (
      <div className="tut-art-icon" aria-hidden>
        🎁
      </div>
    ),
  },
];

export function GachaTutorial({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <Modal onClose={onClose} className="tut">
      <div className="tut-head">ガチャの使い方</div>
      <div className="tut-art" key={i}>
        {step.art}
      </div>
      <div className="title">{step.title}</div>
      <p className="tut-body">{step.body}</p>
      <div className="tut-dots" aria-label={`${i + 1} / ${STEPS.length}`}>
        {STEPS.map((_, j) => (
          <i key={j} className={j === i ? "on" : ""} />
        ))}
      </div>
      <div className="row">
        {i > 0 && (
          <button className="btn ghost" onClick={() => setI(i - 1)}>
            もどる
          </button>
        )}
        <button className="btn primary" onClick={() => (last ? onClose() : setI(i + 1))}>
          {last ? "まわしてみる！" : "つぎへ"}
        </button>
      </div>
      {!last && (
        <button className="btn ghost tut-skip" onClick={onClose}>
          スキップ
        </button>
      )}
    </Modal>
  );
}
