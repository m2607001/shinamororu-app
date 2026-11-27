// サーバー（app/layout.tsx）からも読むので "use client" をつけない

/** カラーテーマ一覧。色の本体は app/globals.css の [data-theme="..."] にある。
 *  ここの main / main2 / bg は設定画面の見本表示用。 */
export const THEMES = [
  { key: "orange", name: "いつもの", main: "#FF7A59", main2: "#FFB347", bg: "#FFF7EE" },
  { key: "sakura", name: "さくら", main: "#F06292", main2: "#F8A5C2", bg: "#FFF5F8" },
  { key: "mint", name: "ミント", main: "#2EB892", main2: "#8FDCC3", bg: "#F2FBF7" },
  { key: "sora", name: "そら", main: "#4A90E2", main2: "#8EC5FF", bg: "#F3F8FE" },
  { key: "lavender", name: "ラベンダー", main: "#8E7CF0", main2: "#C3B6FA", bg: "#F7F5FF" },
] as const;

export type ThemeKey = (typeof THEMES)[number]["key"];

export const THEME_STORAGE_KEY = "kyou-nani:theme";

/** ページ表示前に <head> で実行して、保存済みテーマを先に当てる（オレンジが一瞬見えるのを防ぐ） */
export const THEME_BOOT_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t)document.documentElement.dataset.theme=t}catch(e){}`;
