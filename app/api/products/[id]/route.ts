import { NextResponse } from "next/server";
import { COOKIE_EMOJIS, getStore } from "@/app/lib/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const store = getStore();
  const index = store.products.findIndex((p) => p.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "상품을 찾을 수 없습니다." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 본문을 읽을 수 없습니다." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const { name, price, emoji } = body as Record<string, unknown>;

  if (typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "상품 이름을 입력해주세요." }, { status: 400 });
  }

  const parsedPrice = typeof price === "number" ? price : Number(price);
  if (!Number.isInteger(parsedPrice) || parsedPrice < 0) {
    return NextResponse.json({ error: "가격은 0원 이상의 정수로 입력해주세요." }, { status: 400 });
  }

  const current = store.products[index];
  const nextEmoji =
    typeof emoji === "string" && (COOKIE_EMOJIS as readonly string[]).includes(emoji)
      ? emoji
      : current.emoji;

  const updated = {
    ...current,
    name: name.trim(),
    price: parsedPrice,
    emoji: nextEmoji,
  };
  store.products[index] = updated;

  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const store = getStore();
  const index = store.products.findIndex((p) => p.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "상품을 찾을 수 없습니다." }, { status: 404 });
  }

  const [removed] = store.products.splice(index, 1);
  return NextResponse.json({ product: removed });
}
