"use client";

import { useMemo, useState, useEffect } from "react";
import { formatWon, type Product } from "@/app/lib/store";

interface CartItem {
  product: Product;
  quantity: number;
}

export default function PosClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        if (!res.ok) throw new Error("상품을 불러오지 못했습니다.");
        const data = (await res.json()) as { products: Product[] };
        if (active) {
          setProducts(data.products);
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

  const addToCart = (product: Product) => {
    setToast(null);
    setCart((prev) => {
      const existing = prev[product.id];
      const nextQty = existing ? existing.quantity + 1 : 1;
      return {
        ...prev,
        [product.id]: { product, quantity: nextQty },
      };
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      const existing = prev[productId];
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return {
        ...prev,
        [productId]: { ...existing, quantity: nextQty },
      };
    });
  };

  const clearCart = () => setCart({});

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const totalCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );
  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartItems]
  );

  const handleCheckout = async () => {
    if (cartItems.length === 0 || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "판매 처리에 실패했습니다.");
      }

      const completedTotal = formatWon(totalAmount);
      setCart({});
      setToast(`🍪 판매 완료! (${completedTotal})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "판매 처리 중 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#FEF08A] border-2 border-[#3E2723] shadow-[3px_3px_0_#3E2723] font-display text-lg text-[#3E2723]"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="px-2.5 py-0.5 rounded-lg bg-white border-2 border-[#3E2723] text-sm font-sans font-bold cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-2xl bg-[#FFE4E6] border-2 border-[#3E2723] text-[#BE123C] font-bold"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* 상품 선택 영역 */}
        <section className="md:col-span-7 lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl">쿠키 고르기</h1>
            <span className="text-sm font-bold text-[#6D4C41]">
              카드를 눌러 담아보세요
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-36 rounded-2xl bg-white/70 border-2 border-[#3E2723]/30 animate-pulse"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white border-2 border-[#3E2723] shadow-[3px_3px_0_#3E2723]">
              <p className="text-3xl mb-2">🍪</p>
              <p className="font-display text-xl">등록된 쿠키가 없어요</p>
              <p className="text-sm text-[#6D4C41] mt-1">
                상단 [상품 관리] 메뉴에서 쿠키를 추가해 주세요.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {products.map((product) => {
                const inCartQty = cart[product.id]?.quantity ?? 0;
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => addToCart(product)}
                    className={`relative text-left p-4 rounded-2xl border-2 border-[#3E2723] shadow-[3px_3px_0_#3E2723] transition-all cursor-pointer active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
                      inCartQty > 0
                        ? "bg-[#FEF08A]"
                        : "bg-white hover:bg-[#FFFBEB]"
                    }`}
                  >
                    {inCartQty > 0 && (
                      <span className="absolute -top-2.5 -right-2.5 min-w-8 h-8 px-2 flex items-center justify-center rounded-full bg-[#F43F5E] text-white border-2 border-[#3E2723] font-display text-base shadow-[2px_2px_0_#3E2723]">
                        {inCartQty}
                      </span>
                    )}
                    <div className="text-4xl mb-2.5" aria-hidden="true">
                      {product.emoji}
                    </div>
                    <div className="font-bold text-base leading-snug break-keep">
                      {product.name}
                    </div>
                    <div className="font-display text-xl text-[#E11D48] mt-1.5">
                      {formatWon(product.price)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 주문서(장바구니) 영역 */}
        <aside className="md:col-span-5 lg:col-span-4 md:sticky md:top-24 rounded-2xl bg-white border-2 border-[#3E2723] shadow-[4px_4px_0_#3E2723] p-4 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-dashed border-[#3E2723]/30 pb-3">
            <h2 className="font-display text-2xl flex items-center gap-2">
              <span>🧾 주문 내역</span>
              {totalCount > 0 && (
                <span className="text-sm font-sans font-bold px-2.5 py-0.5 rounded-full bg-[#FFE4E6] text-[#E11D48] border border-[#3E2723]">
                  {totalCount}개
                </span>
              )}
            </h2>
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FFF5F7] border border-[#3E2723] hover:bg-[#FFE4E6] cursor-pointer"
              >
                비우기
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <div className="py-8 text-center text-[#6D4C41]">
              <p className="text-3xl mb-2">🛒</p>
              <p className="font-bold">아직 담은 쿠키가 없어요</p>
              <p className="text-sm mt-1">원하는 쿠키를 눌러 담아주세요!</p>
            </div>
          ) : (
            <ul className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {cartItems.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FFF5F7] border-2 border-[#3E2723]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm truncate">
                      <span className="mr-1">{product.emoji}</span>
                      {product.name}
                    </div>
                    <div className="text-xs font-bold text-[#6D4C41] mt-0.5">
                      {formatWon(product.price * quantity)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`${product.name} 수량 줄이기`}
                      onClick={() => updateQuantity(product.id, -1)}
                      className="w-9 h-9 rounded-xl bg-white border-2 border-[#3E2723] font-display text-xl flex items-center justify-center hover:bg-[#FFE4E6] cursor-pointer active:translate-y-0.5"
                    >
                      −
                    </button>
                    <span className="w-7 text-center font-display text-lg">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`${product.name} 수량 늘리기`}
                      onClick={() => updateQuantity(product.id, 1)}
                      className="w-9 h-9 rounded-xl bg-white border-2 border-[#3E2723] font-display text-xl flex items-center justify-center hover:bg-[#FEF08A] cursor-pointer active:translate-y-0.5"
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t-2 border-dashed border-[#3E2723]/30 pt-3 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="font-bold text-base">합계</span>
              <span className="font-display text-3xl text-[#E11D48]">
                {formatWon(totalAmount)}
              </span>
            </div>

            <button
              type="button"
              disabled={cartItems.length === 0 || submitting}
              onClick={handleCheckout}
              className="hidden md:flex w-full py-3.5 rounded-2xl border-2 border-[#3E2723] font-display text-xl items-center justify-center gap-2 transition-all shadow-[3px_3px_0_#3E2723] bg-[#F43F5E] text-white hover:bg-[#E11D48] disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed cursor-pointer active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              {submitting ? "처리 중..." : "🍪 판매 완료"}
            </button>
          </div>
        </aside>
      </div>

      {/* 모바일 하단 고정 결제 바 */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t-2 border-[#3E2723] px-4 py-3 shadow-[0_-4px_12px_rgba(62,39,35,0.1)]">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[#6D4C41]">
              총 {totalCount}개 합계
            </div>
            <div className="font-display text-2xl text-[#E11D48] leading-tight">
              {formatWon(totalAmount)}
            </div>
          </div>
          <button
            type="button"
            disabled={cartItems.length === 0 || submitting}
            onClick={handleCheckout}
            className="flex-1 max-w-48 py-3 rounded-xl border-2 border-[#3E2723] font-display text-xl bg-[#F43F5E] text-white shadow-[2px_2px_0_#3E2723] disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none cursor-pointer active:translate-y-0.5"
          >
            {submitting ? "처리 중..." : "판매 완료"}
          </button>
        </div>
      </div>
    </div>
  );
}
