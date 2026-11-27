"use client";

import { sfx, soundSetting } from "@/lib/sound";
import { THEMES, setTheme, useTheme } from "@/lib/theme";

export function SettingsScreen({ toast }: { toast: (msg: string) => void }) {
  const current = useTheme();
  const soundOn = soundSetting.useValue();

  return (
    <>
      <h2>設定</h2>
      <p className="lead">アプリの見た目や音を好みに変えられます。</p>
      <div className="card">
        <div className="sechead">🎨 テーマカラー</div>
        {/* 行のどこを押しても選べるラジオ一覧 */}
        <div className="themes" role="radiogroup" aria-label="テーマカラー">
          {THEMES.map((t) => {
            const on = t.key === current;
            return (
              <button
                key={t.key}
                className={"theme" + (on ? " on" : "")}
                role="radio"
                aria-checked={on}
                onClick={() => {
                  if (on) return;
                  setTheme(t.key);
                  toast(`テーマを「${t.name}」にしました`);
                }}
              >
                <span className="radio" style={on ? { borderColor: t.main } : undefined}>
                  {on && <i style={{ background: t.main }} />}
                </span>
                <span className="swatch">
                  <i style={{ background: t.main }} />
                  <i style={{ background: t.main2 }} />
                </span>
                <span className="tname">{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="card">
        <div className="sechead">🔊 効果音</div>
        <button
          className="toggle-row"
          role="switch"
          aria-checked={soundOn}
          onClick={() => {
            const v = !soundOn;
            soundSetting.set(v);
            if (v) sfx.drop(); // オンにしたら試しに鳴らす
            toast(v ? "効果音をオンにしました" : "効果音をオフにしました");
          }}
        >
          <span>ガチャの効果音</span>
          <span className={"switch" + (soundOn ? " on" : "")}>
            <i />
          </span>
        </button>
      </div>
      <p className="proto">※設定はこの端末のブラウザに保存されます</p>
    </>
  );
}
