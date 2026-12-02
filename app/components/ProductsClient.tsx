"use client";

import { useEffect, useState } from "react";
import { COOKIE_EMOJIS, formatWon, type Product } from "@/app/lib/store";

export default function ProductsClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 새 상품 추가 폼 상태
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newEmoji, setNewEmoji] = useState<string>("🍪");
  const [adding, setAdding] = useState(false);

  // 수정 중인 상품 상태
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editEmoji, setEditEmoji] = useState<string>("🍪");
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        if (!res.ok) throw new Error("상품 목록을 불러오지 못했습니다.");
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

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adding) return;

    const trimmedName = newName.trim();
    const parsedPrice = Number(newPrice);
    if (!trimmedName) {
      setError("상품 이름을 입력해주세요.");
      return;
    }
    if (!Number.isInteger(parsedPrice) || parsedPrice < 0 || newPrice.trim() === "") {
      setError("가격은 0원 이상의 정수로 입력해주세요.");
      return;
    }

    setAdding(true);
    setError(null);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          price: parsedPrice,
          emoji: newEmoji,
        }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        throw new Error(data.error || "상품 추가에 실패했습니다.");
      }
      setProducts((prev) => [...prev, data.product!]);
      setNewName("");
      setNewPrice("");
      setNewEmoji("🍪");
    } catch (err) {
      setError(err instanceof Error ? err.message : "상품 추가 중 오류가 발생했습니다.");
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setEditName(product.name);
    setEditPrice(String(product.price));
    setEditEmoji(product.emoji);
    setError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async (id: string) => {
    if (savingEdit) return;
    const trimmedName = editName.trim();
    const parsedPrice = Number(editPrice);
    if (!trimmedName) {
      setError("상품 이름을 입력해주세요.");
      return;
    }
    if (!Number.isInteger(parsedPrice) || parsedPrice < 0 || editPrice.trim() === "") {
      setError("가격은 0원 이상의 정수로 입력해주세요.");
      return;
    }

    setSavingEdit(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          price: parsedPrice,
          emoji: editEmoji,
        }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        throw new Error(data.error || "상품 수정에 실패했습니다.");
      }
      setProducts((prev) => prev.map((p) => (p.id === id ? data.product! : p)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "상품 수정 중 오류가 발생했습니다.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (product: Product) => {
    setError(null);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "상품 삭제에 실패했습니다.");
      }
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      if (editingId === product.id) {
        setEditingId(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "상품 삭제 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl">상품 관리</h1>

      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-2xl bg-[#FFE4E6] border-2 border-[#3E2723] text-[#BE123C] font-bold"
        >
          {error}
        </div>
      )}

      {/* 새 상품 추가 */}
      <section className="p-5 rounded-2xl bg-white border-2 border-[#3E2723] shadow-[4px_4px_0_#3E2723] space-y-4">
        <h2 className="font-display text-xl">새 쿠키 추가</h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7">
              <label htmlFor="new-product-name" className="block text-sm font-bold mb-1">
                상품 이름
              </label>
              <input
                id="new-product-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="예: 세바쿠 딸기 크림 쿠키"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5F7] border-2 border-[#3E2723] font-bold focus:outline-none focus:bg-[#FEF08A]/40"
              />
            </div>

            <div className="sm:col-span-5">
              <label htmlFor="new-product-price" className="block text-sm font-bold mb-1">
                가격 (원)
              </label>
              <input
                id="new-product-price"
                type="number"
                min={0}
                step={100}
                inputMode="numeric"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="예: 4000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5F7] border-2 border-[#3E2723] font-bold focus:outline-none focus:bg-[#FEF08A]/40"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <span className="block text-sm font-bold">이모지 선택</span>
              <div className="flex flex-wrap gap-1.5">
                {COOKIE_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setNewEmoji(emoji)}
                    className={`w-10 h-10 rounded-xl border-2 border-[#3E2723] text-xl flex items-center justify-center cursor-pointer transition-transform active:translate-y-0.5 ${
                      newEmoji === emoji
                        ? "bg-[#FEF08A] shadow-[2px_2px_0_#3E2723]"
                        : "bg-white hover:bg-[#FFF5F7]"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={adding}
              className="px-6 py-3 rounded-xl bg-[#F43F5E] text-white border-2 border-[#3E2723] shadow-[3px_3px_0_#3E2723] font-display text-lg hover:bg-[#E11D48] disabled:opacity-60 cursor-pointer active:translate-y-0.5"
            >
              {adding ? "추가 중..." : "+ 상품 추가"}
            </button>
          </div>
        </form>
      </section>

      {/* 등록된 상품 목록 */}
      <section className="space-y-3">
        <h2 className="font-display text-xl">
          등록된 상품 ({products.length}개)
        </h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-20 rounded-2xl bg-white/70 border-2 border-[#3E2723]/30 animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white border-2 border-[#3E2723] shadow-[3px_3px_0_#3E2723]">
            <p className="font-bold text-[#6D4C41]">등록된 상품이 없습니다.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {products.map((product) => {
              const isEditing = editingId === product.id;

              return (
                <li
                  key={product.id}
                  className="p-4 rounded-2xl bg-white border-2 border-[#3E2723] shadow-[3px_3px_0_#3E2723]"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <input
                          type="text"
                          aria-label="수정할 상품 이름"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="sm:col-span-7 px-3 py-2 rounded-xl bg-[#FFF5F7] border-2 border-[#3E2723] font-bold"
                        />
                        <input
                          type="number"
                          aria-label="수정할 상품 가격"
                          min={0}
                          step={100}
                          inputMode="numeric"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="sm:col-span-5 px-3 py-2 rounded-xl bg-[#FFF5F7] border-2 border-[#3E2723] font-bold"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {COOKIE_EMOJIS.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => setEditEmoji(emoji)}
                              className={`w-9 h-9 rounded-lg border-2 border-[#3E2723] text-lg flex items-center justify-center cursor-pointer ${
                                editEmoji === emoji ? "bg-[#FEF08A]" : "bg-white"
                              }`}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="px-3.5 py-2 rounded-xl bg-white border-2 border-[#3E2723] font-bold text-sm cursor-pointer"
                          >
                            취소
                          </button>
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(product.id)}
                            className="px-4 py-2 rounded-xl bg-[#F43F5E] text-white border-2 border-[#3E2723] font-display text-base cursor-pointer"
                          >
                            {savingEdit ? "저장 중..." : "저장"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-12 h-12 shrink-0 rounded-xl bg-[#FFF5F7] border-2 border-[#3E2723] flex items-center justify-center text-2xl"
                          aria-hidden="true"
                        >
                          {product.emoji}
                        </span>
                        <div className="min-w-0">
                          <div className="font-bold text-base sm:text-lg truncate">
                            {product.name}
                          </div>
                          <div className="font-display text-lg text-[#E11D48]">
                            {formatWon(product.price)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(product)}
                          className="px-3.5 py-2 rounded-xl bg-[#FEF08A] border-2 border-[#3E2723] font-bold text-sm hover:brightness-95 cursor-pointer"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="px-3.5 py-2 rounded-xl bg-[#FFE4E6] text-[#BE123C] border-2 border-[#3E2723] font-bold text-sm hover:bg-[#FECDD3] cursor-pointer"
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
