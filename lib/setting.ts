"use client";

import { useSyncExternalStore } from "react";

/** localStorage に保存する小さな設定値を作る（別タブでの変更も反映） */
export function createSetting<T>(key: string, fallback: T, valid: (v: unknown) => v is T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;

  const read = (): T => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw == null) return fallback;
      const v: unknown = JSON.parse(raw);
      return valid(v) ? v : fallback;
    } catch {
      return fallback;
    }
  };

  const get = (): T => (cache ??= read());

  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = read();
        cb();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    get,
    set(v: T) {
      cache = v;
      try {
        window.localStorage.setItem(key, JSON.stringify(v));
      } catch {
        // 保存できなくても今の画面には反映する
      }
      listeners.forEach((l) => l());
    },
    /** 今の値（サーバー描画時は fallback） */
    useValue(): T {
      return useSyncExternalStore(subscribe, get, () => fallback);
    },
  };
}
