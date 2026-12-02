import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getKstDateParts, getStore, type SaleRecordItem } from "@/app/lib/store";

export async function GET() {
  await connection();
  const store = getStore();
  const { kstDate: today } = getKstDateParts();

  let todayTotalSales = 0;
  const countMap = new Map<string, { name: string; emoji: string; quantity: number }>();

  for (const record of store.records) {
    if (record.kstDate !== today) continue;
    todayTotalSales += record.totalAmount;

    for (const item of record.items) {
      const existing = countMap.get(item.productId);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        countMap.set(item.productId, {
          name: item.name,
          emoji: item.emoji,
          quantity: item.quantity,
        });
      }
    }
  }

  return NextResponse.json({
    today,
    todayTotalSales,
    productSalesCounts: Array.from(countMap.values()),
    records: store.records,
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 본문을 읽을 수 없습니다." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !Array.isArray((body as { items?: unknown }).items)) {
    return NextResponse.json({ error: "주문 항목이 올바르지 않습니다." }, { status: 400 });
  }

  const rawItems = (body as { items: unknown[] }).items;
  if (rawItems.length === 0) {
    return NextResponse.json({ error: "장바구니가 비어 있습니다." }, { status: 400 });
  }

  const store = getStore();
  const saleItems: SaleRecordItem[] = [];
  let totalAmount = 0;

  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") {
      return NextResponse.json({ error: "주문 항목 형식이 잘못되었습니다." }, { status: 400 });
    }
    const { productId, quantity } = raw as Record<string, unknown>;
    const qty = typeof quantity === "number" ? quantity : Number(quantity);

    if (typeof productId !== "string" || !Number.isInteger(qty) || qty <= 0) {
      return NextResponse.json({ error: "수량은 1 이상의 정수여야 합니다." }, { status: 400 });
    }

    const product = store.products.find((p) => p.id === productId);
    if (!product) {
      return NextResponse.json({ error: "존재하지 않는 상품이 포함되어 있습니다." }, { status: 400 });
    }

    const subtotal = product.price * qty;
    totalAmount += subtotal;
    saleItems.push({
      productId: product.id,
      name: product.name,
      emoji: product.emoji,
      price: product.price,
      quantity: qty,
      subtotal,
    });
  }

  const now = new Date();
  const { kstDate, kstTime } = getKstDateParts(now);

  const record = {
    id: `sale-${store.nextRecordSeq++}`,
    createdAt: now.toISOString(),
    kstDate,
    kstTime,
    items: saleItems,
    totalAmount,
  };

  store.records.unshift(record);
  return NextResponse.json({ record }, { status: 201 });
}
