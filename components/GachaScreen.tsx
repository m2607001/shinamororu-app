"use client";

import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { ACTS, GACHA_PER_DAY, GENRE_ITEMS, GENRES, minText, pick, type Activity, type GenreFilter } from "@/lib/data";
import { createSetting } from "@/lib/setting";
import { sfx } from "@/lib/sound";
import { Chips } from "./Chips";
import { GachaTutorial } from "./GachaTutorial";
import { Modal } from "./Modal";

const isBool = (v: unknown): v is boolean => typeof v === "boolean";
/** チュートリアルを見終わったか（初回だけ自動で出す） */
const tutorialSeen = createSetting("kyou-nani:gacha-tutorial-seen", false, isBool);
/** 一度でもガチャをまわしたか（まわすまでハンドルに「ここをタップ」を出す） */
const hasSpun = createSetting("kyou-nani:gacha-spun", false, isBool);

const noopSubscribe = () => () => {};
/** サーバー描画時は false。保存済みの設定が読めるまでチュートリアルを出さないため */
const useIsClient = () => useSyncExternalStore(noopSubscribe, () => true, () => false);

const BALL_POS = [
  [20, 120], [62, 138], [106, 128], [150, 140], [170, 98], [40, 78],
  [90, 86], [130, 64], [70, 40], [118, 22], [16, 34], [160, 40],
];

/** レアが出る確率（3%） */
const RARE_RATE = 0.03;
const GOLD = ["#FFD54A", "#F5B800", "#FFF1A8", "#E0A100", "#FFFFFF"];

// 演出のタイミング（ms）
const T_DROP = 800; // カプセルが取り出し口に落ちる
const T_OPENING = 1500; // 真ん中に大きいカプセルが出る
const WOBBLE = 1100; // プルプルする長さ（レアは長め）
const WOBBLE_RARE = 1800;
const BURST = 380; // パカッと開いてから結果カードが出るまで

/** idle → wobble（プルプル）→ burst（パカッ）→ result（結果カード） */
type Stage = "idle" | "wobble" | "burst" | "result";
type Pull = { act: Activity; rare: boolean };
type Piece = { id: number; dx: number; dy: number; rot: number; color: string; w: number; h: number; delay: number; dur: number; spark: boolean };

function makeConfetti(colors: string[], n: number): Piece[] {
  return Array.from({ length: n }, (_, i) => {
    const ang = Math.random() * Math.PI * 2;
    const dist = 90 + Math.random() * 130;
    return {
      id: i,
      dx: Math.cos(ang) * dist,
      dy: Math.sin(ang) * dist - 60,
      rot: Math.random() * 720 - 360,
      color: colors[i % colors.length],
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      delay: Math.random() * 0.15,
      dur: 1.4 + Math.random() * 0.8,
      spark: i % 8 === 0,
    };
  });
}

type Props = {
  remain: number;
  onSpin: () => void;
  onDo: (a: Activity) => void;
};

export function GachaScreen({ remain, onSpin, onDo }: Props) {
  const [genre, setGenre] = useState<GenreFilter>("all");
  const [spinning, setSpinning] = useState(false);
  const handleRef = useRef<HTMLButtonElement>(null);
  const [drop, setDrop] = useState<{ color: string; rare: boolean } | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [pull, setPull] = useState<Pull | null>(null);
  const [confetti, setConfetti] = useState<Piece[]>([]);
  const busy = useRef(false); // 演出中は回せない（「もう一回」から呼ぶ時も最新の状態を見るため ref）
  const timers = useRef<number[]>([]);
  const isClient = useIsClient();
  const seen = tutorialSeen.useValue();
  const spun = hasSpun.useValue();
  const [helpOpen, setHelpOpen] = useState(false);
  const showTutorial = isClient && (helpOpen || !seen);
  const closeTutorial = () => {
    tutorialSeen.set(true);
    setHelpOpen(false);
  };
  const showHint = isClient && !spun && !showTutorial && remain > 0;

  const cols =
    genre === "all"
      ? (Object.keys(GENRES) as GenreFilter[]).slice(1).map((k) => GENRES[k].color)
      : [GENRES[genre].color];

  const spin = () => {
    if (remain <= 0 || busy.current) return;
    busy.current = true;
    onSpin();
    if (!hasSpun.get()) hasSpun.set(true);
    const pool = ACTS.filter((a) => genre === "all" || a.g === genre);
    const p: Pull = { act: pick(pool), rare: Math.random() < RARE_RATE };
    const color = GENRES[p.act.g].color;
    const tOpen = T_OPENING + (p.rare ? WOBBLE_RARE : WOBBLE);

    sfx.rattle();
    handleRef.current?.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: 600 });
    setSpinning(true);
    setDrop(null);
    setConfetti([]);
    timers.current.forEach(clearTimeout);
    timers.current = [
      window.setTimeout(() => {
        setSpinning(false);
        setDrop({ color, rare: p.rare });
        sfx.drop();
      }, T_DROP),
      window.setTimeout(() => {
        setPull(p);
        setStage("wobble");
      }, T_OPENING),
      window.setTimeout(() => {
        setStage("burst");
        sfx.open();
        if (p.rare) sfx.fanfare();
        setConfetti(makeConfetti(p.rare ? GOLD : [color, "var(--main)", "var(--main2)", "#FFE27A", "#fff"], p.rare ? 70 : 40));
      }, tOpen),
      window.setTimeout(() => setStage("result"), tOpen + BURST),
      window.setTimeout(() => setConfetti([]), tOpen + 2600),
    ];
  };

  const close = () => {
    timers.current.forEach(clearTimeout);
    setStage("idle");
    setPull(null);
    setDrop(null);
    setConfetti([]);
    busy.current = false;
  };

  // remain は spin 時点で親が減らしているので、モーダル表示時の値がそのまま「残り回数」
  return (
    <>
      <div className="h2row">
        <h2>ヒマつぶしガチャ</h2>
        <button className="help-btn" onClick={() => setHelpOpen(true)}>
          ？ 使い方
        </button>
      </div>
      <p className="lead">迷ったらまわすだけ。今日やることをガチャが決めます。</p>

      <div className="card">
        <div className="label">ジャンルをえらぶ</div>
        <Chips items={GENRE_ITEMS} value={genre} onChange={setGenre} />
      </div>

      <div className="machine">
        <div className={"globe" + (spinning ? " shake" : "")}>
          {BALL_POS.map(([x, y], i) => (
            <div
              key={i}
              className="ball"
              style={{ left: x, top: y, background: cols[i % cols.length], animationDelay: `${i * 0.03}s` }}
            />
          ))}
        </div>
        <div className="base">
          {showHint && <div className="handle-ring" aria-hidden />}
          <button
            ref={handleRef}
            className="handle"
            aria-label="ガチャをまわす"
            disabled={remain <= 0}
            onClick={spin}
          />
          <div className="turn">まわす</div>
          {showHint && (
            <div className="tap-hint" aria-hidden>
              👆 ここをタップ！
            </div>
          )}
          <div className="slot" />
          {drop && <div className={"drop show" + (drop.rare ? " rare" : "")} style={{ background: drop.color }} />}
        </div>
      </div>

      <div className="remain">
        今日の残り
        <div className="dots">
          {Array.from({ length: GACHA_PER_DAY }, (_, i) => (
            <i key={i} className={i < GACHA_PER_DAY - remain ? "used" : ""} />
          ))}
        </div>
        <span>{remain}回</span>
      </div>
      <p className="note">ガチャは1日3回まで。引きすぎて迷わないための制限です。</p>

      {/* 演出：カプセルがプルプル → パカッ */}
      {pull && (stage === "wobble" || stage === "burst") && (
        <div className={"overlay show opening" + (pull.rare ? " rare" : "")} aria-live="polite">
          {pull.rare && <div className="rays" />}
          {pull.rare && <div className="rare-label">✨ レア ✨</div>}
          <div className={"capsule" + (pull.rare ? " rare" : "") + (stage === "burst" ? " open" : "")}>
            <div className="cap-top" style={pull.rare ? undefined : { background: GENRES[pull.act.g].color }} />
            <div className="cap-bot" />
          </div>
          {stage === "burst" && <div className="flash" />}
        </div>
      )}

      {pull && stage === "result" && (
        <Modal onClose={close} className={pull.rare ? "rare" : undefined}>
          {pull.rare && <div className="rare-ribbon">✨ レア ✨</div>}
          <div className="icon">{pull.act.icon}</div>
          <span className="tag" style={{ background: GENRES[pull.act.g].color }}>
            {GENRES[pull.act.g].name}
          </span>
          <div className="title">{pull.act.title}</div>
          <div className="ask">…するのはいかがでしょうか？</div>
          <div className="meta">目安 {minText(pull.act.min)}</div>
          <button
            className="btn primary"
            onClick={() => {
              onDo(pull.act);
              close();
            }}
          >
            やることリストに追加する
          </button>
          {remain > 0 ? (
            <button
              className="btn ghost"
              onClick={() => {
                close();
                window.setTimeout(spin, 250);
              }}
            >
              もう一回まわす（残り{remain}回）
            </button>
          ) : (
            <p className="note" style={{ marginTop: 12 }}>
              今日のガチャはおしまい。
              <br />
              まずはこれをやってみよう！
            </p>
          )}
          <button className="btn ghost" style={{ boxShadow: "none", border: "none", color: "var(--sub)", padding: 8 }} onClick={close}>
            とじる
          </button>
        </Modal>
      )}

      {showTutorial && <GachaTutorial onClose={closeTutorial} />}

      {/* 紙吹雪（結果カードの上にも重ねて降らせる） */}
      {confetti.length > 0 && (
        <div className="confetti" aria-hidden>
          {confetti.map((c) => (
            <i
              key={c.id}
              className={c.spark ? "spark" : undefined}
              style={
                {
                  "--dx": `${c.dx}px`,
                  "--dy": `${c.dy}px`,
                  "--rot": `${c.rot}deg`,
                  "--delay": `${c.delay}s`,
                  "--dur": `${c.dur}s`,
                  background: c.color,
                  width: c.w,
                  height: c.h,
                } as CSSProperties
              }
            >
              {c.spark ? "✨" : null}
            </i>
          ))}
        </div>
      )}
    </>
  );
}
