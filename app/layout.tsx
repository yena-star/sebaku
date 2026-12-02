import type { Metadata } from "next";
import { Jua, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import TopNav from "./components/TopNav";

const jua = Jua({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-jua",
});

const notoSansKr = Noto_Sans_KR({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-noto-sans-kr",
});

export const metadata: Metadata = {
  title: "세바쿠 계산대 🍪",
  description: "세상을 바꾸는 쿠키, 세바쿠 간편 계산대 웹앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${jua.variable} ${notoSansKr.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFF5F7] text-[#3E2723]">
        <TopNav />
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-5 pb-28 md:pb-8">
          {children}
        </main>
      </body>
    </html>
  );
}
