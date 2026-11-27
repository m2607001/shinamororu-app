"use client";

import { useSyncExternalStore } from "react";
import { THEMES, THEME_STORAGE_KEY, type ThemeKey } from "./themeData";

export { THEMES, type ThemeKey };

const DEFAULT: ThemeKey = "orange";
const isTheme = (v: unknown): v is ThemeKey => THEMES.some((t) => t.key === v);

const listeners = new Set<() => void>();

function read(): ThemeKey {
  try {
    const v = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(v) ? v : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) {
      document.documentElement.dataset.theme = read();
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** 今のテーマ。サーバー描画時は「いつもの」。 */
export function useTheme(): ThemeKey {
  return useSyncExternalStore(subscribe, read, () => DEFAULT);
}

export function setTheme(key: ThemeKey) {
  document.documentElement.dataset.theme = key;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, key);
  } catch {
    // 保存できなくても今の画面には反映する
  }
  listeners.forEach((l) => l());
}
