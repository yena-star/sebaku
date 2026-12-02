import { NextResponse } from "next/server";
import { connection } from "next/server";
import { COOKIE_EMOJIS, getStore } from "@/app/lib/store";

function parseProductInput(body: unknown) {
  if (!body || typeof body !== "object") {
    return { error: "잘못된 요청입니다." } as const;
  }
  const { name, price, emoji } = body as Record<string, unknown>;

  if (typeof name !== "string" || name.trim().length === 0) {
    return { error: "상품 이름을 입력해주세요." } as const;
  }

  const parsedPrice = typeof price === "number" ? price : Number(price);
  if (!Number.isInteger(parsedPrice) || parsedPrice < 0) {
    return { error: "가격은 0원 이상의 정수로 입력해주세요." } as const;
  }

  const validEmoji =
    typeof emoji === "string" && (COOKIE_EMOJIS as readonly string[]).includes(emoji)
      ? emoji
      : "🍪";

  return {
    name: name.trim(),
    price: parsedPrice,
    emoji: validEmoji,
  } as const;
}

export async function GET() {
  await connection();
  const store = getStore();
  return NextResponse.json({ products: store.products });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 본문을 읽을 수 없습니다." }, { status: 400 });
  }

  const parsed = parseProductInput(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const store = getStore();
  const product = {
    id: `cookie-${store.nextProductSeq++}`,
    name: parsed.name,
    price: parsed.price,
    emoji: parsed.emoji,
  };
  store.products.push(product);

  return NextResponse.json({ product }, { status: 201 });
}
