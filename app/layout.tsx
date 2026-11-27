import type { Metadata, Viewport } from "next";
import { M_PLUS_Rounded_1c } from "next/font/google";
import { THEME_BOOT_SCRIPT } from "@/lib/themeData";
import "./globals.css";

const rounded = M_PLUS_Rounded_1c({
  weight: ["400", "700", "800"],
  subsets: ["latin"],
  preload: false,
  variable: "--font-rounded",
});

export const metadata: Metadata = {
  title: "きょうナニする？",
  description: "ヒマつぶしガチャ・おまかせ提案・1日のふりかえりで、今日やることが決まるアプリ",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme は表示前のスクリプトが書き換えるので、ずれの警告を出さない
    <html lang="ja" className={rounded.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
