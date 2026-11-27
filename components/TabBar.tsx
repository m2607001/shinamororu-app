"use client";

export type Tab = "gacha" | "suggest" | "review" | "history" | "settings";

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: "gacha", label: "ガチャ", icon: <><circle cx="12" cy="10" r="7" /><path d="M5 10h14M8 21h8M12 17v4" /></> },
  { key: "suggest", label: "提案", icon: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /> },
  { key: "review", label: "ふりかえり", icon: <><path d="M9 11l3 3 8-8" /><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" /></> },
  { key: "history", label: "記録", icon: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></> },
  { key: "settings", label: "設定", icon: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></> },
];

type Props = {
  tab: Tab;
  onChange: (t: Tab) => void;
  /** タブごとの通知バッジの数（0 なら表示しない） */
  badges?: Partial<Record<Tab, number>>;
};

export function TabBar({ tab, onChange, badges = {} }: Props) {
  return (
    <nav>
      {TABS.map((t) => {
        const n = badges[t.key] ?? 0;
        return (
          <button
            key={t.key}
            className={tab === t.key ? "on" : ""}
            onClick={() => onChange(t.key)}
            aria-label={n > 0 ? `${t.label}（やることが${n}件）` : undefined}
          >
            <span className="tabicon">
              <svg viewBox="0 0 24 24">{t.icon}</svg>
              {/* key に数を入れて、増えるたびにポンッと出るアニメをやり直す */}
              {n > 0 && <span key={n} className={"tabbadge" + (n > 99 ? " wide" : "")}>{n > 99 ? "99+" : n}</span>}
            </span>
            {t.label}
          </button>
        );
      })}
    </nav>
  );
}
