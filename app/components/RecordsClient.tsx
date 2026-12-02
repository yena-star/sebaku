"use client";

import { useCallback, useEffect, useState } from "react";
import { formatWon, type SaleRecord } from "@/app/lib/store";

interface ProductSalesCount {
  name: string;
  emoji: string;
  quantity: number;
}

interface RecordsResponse {
  today: string;
  todayTotalSales: number;
  productSalesCounts: ProductSalesCount[];
  records: SaleRecord[];
}

export default function RecordsClient() {
  const [data, setData] = useState<RecordsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/records", { cache: "no-store" });
      if (!res.ok) throw new Error("판매 기록을 불러오지 못했습니다.");
      const json = (await res.json()) as RecordsResponse;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/records", { cache: "no-store" });
        if (!res.ok) throw new Error("판매 기록을 불러오지 못했습니다.");
        const json = (await res.json()) as RecordsResponse;
        if (active) {
          setData(json);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl">판매 기록</h1>
          {data?.today && (
            <p className="text-sm font-bold text-[#6D4C41] mt-0.5">
              오늘 날짜: {data.today}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={fetchRecords}
          className="px-4 py-2 rounded-xl bg-white border-2 border-[#3E2723] shadow-[2px_2px_0_#3E2723] font-display text-base hover:bg-[#FEF08A] cursor-pointer active:translate-y-0.5"
        >
          🔄 새로고침
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-2xl bg-[#FFE4E6] border-2 border-[#3E2723] text-[#BE123C] font-bold"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="h-32 rounded-2xl bg-white/70 border-2 border-[#3E2723]/30 animate-pulse" />
          <div className="h-32 rounded-2xl bg-white/70 border-2 border-[#3E2723]/30 animate-pulse" />
        </div>
      ) : (
        <>
          {/* 상단 요약: 오늘 총 매출 + 상품별 판매 개수 */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 p-5 rounded-2xl bg-[#FEF08A] border-2 border-[#3E2723] shadow-[4px_4px_0_#3E2723] flex flex-col justify-center">
              <div className="text-sm font-bold text-[#6D4C41]">오늘 총 매출</div>
              <div className="font-display text-4xl sm:text-5xl text-[#E11D48] mt-1">
                {formatWon(data?.todayTotalSales ?? 0)}
              </div>
            </div>

            <div className="md:col-span-7 p-5 rounded-2xl bg-white border-2 border-[#3E2723] shadow-[4px_4px_0_#3E2723]">
              <div className="text-sm font-bold text-[#6D4C41] mb-3">
                오늘 상품별 판매 개수
              </div>
              {!data || data.productSalesCounts.length === 0 ? (
                <p className="text-sm font-bold text-[#6D4C41]/80 py-2">
                  아직 오늘 판매된 쿠키가 없어요.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {data.productSalesCounts.map((item) => (
                    <div
                      key={item.name}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FFF5F7] border-2 border-[#3E2723]"
                    >
                      <span aria-hidden="true">{item.emoji}</span>
                      <span className="font-bold text-sm">{item.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#F43F5E] text-white font-display text-sm border border-[#3E2723]">
                        {item.quantity}개
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 하단: 시간·상품·수량·금액 목록 (최신이 위) */}
          <section className="rounded-2xl bg-white border-2 border-[#3E2723] shadow-[4px_4px_0_#3E2723] overflow-hidden">
            <div className="px-5 py-3.5 bg-[#FFE4E6] border-b-2 border-[#3E2723] flex items-center justify-between">
              <h2 className="font-display text-xl">상세 판매 내역</h2>
              <span className="text-xs font-bold text-[#6D4C41]">
                총 {data?.records.length ?? 0}건 (최신순)
              </span>
            </div>

            {!data || data.records.length === 0 ? (
              <div className="p-10 text-center text-[#6D4C41]">
                <p className="text-3xl mb-2">🧾</p>
                <p className="font-bold">아직 판매 기록이 없습니다.</p>
                <p className="text-sm mt-1">
                  판매 화면에서 쿠키를 판매하면 이곳에 바로 기록됩니다.
                </p>
              </div>
            ) : (
              <div className="divide-y-2 divide-[#3E2723]/15">
                {data.records.map((record) => (
                  <div
                    key={record.id}
                    className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#FEF08A] border border-[#3E2723] font-bold text-xs sm:text-sm">
                        {record.kstTime}
                      </span>
                      <ul className="flex flex-wrap gap-x-3 gap-y-1">
                        {record.items.map((item, idx) => (
                          <li
                            key={`${record.id}-${item.productId}-${idx}`}
                            className="text-sm sm:text-base font-bold"
                          >
                            <span className="mr-1">{item.emoji}</span>
                            {item.name}{" "}
                            <span className="text-[#E11D48]">×{item.quantity}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="font-display text-xl sm:text-2xl text-[#3E2723] text-right shrink-0">
                      {formatWon(record.totalAmount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
