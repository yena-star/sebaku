"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "판매", emoji: "🛒" },
  { href: "/records", label: "판매 기록", emoji: "🧾" },
  { href: "/products", label: "상품 관리", emoji: "🍪" },
] as const;

export default function TopNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 bg-[#FFF5F7]/95 backdrop-blur border-b-2 border-[#3E2723]">
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-2xl tracking-tight text-[#3E2723]"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#FEF08A] border-2 border-[#3E2723] shadow-[2px_2px_0_#3E2723] text-xl">
            🍪
          </span>
          <span>세바쿠 계산대</span>
          <span className="hidden md:inline-block text-xs font-sans font-bold px-2 py-0.5 rounded-full bg-[#FFE4E6] text-[#E11D48] border border-[#3E2723]">
            세상을 바꾸는 쿠키
          </span>
        </Link>

        <nav aria-label="주 메뉴" className="grid grid-cols-3 sm:flex gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-4 py-2 rounded-xl border-2 border-[#3E2723] font-display text-sm sm:text-lg whitespace-nowrap transition-transform active:translate-y-0.5 ${
                  isActive
                    ? "bg-[#F43F5E] text-white shadow-[2px_2px_0_#3E2723]"
                    : "bg-white text-[#3E2723] hover:bg-[#FEF08A]"
                }`}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
