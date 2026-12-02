export interface Product {
  id: string;
  name: string;
  price: number;
  emoji: string;
}

export interface SaleRecordItem {
  productId: string;
  name: string;
  emoji: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface SaleRecord {
  id: string;
  createdAt: string; // ISO string
  kstDate: string; // YYYY-MM-DD in Asia/Seoul
  kstTime: string; // HH:MM:SS in Asia/Seoul
  items: SaleRecordItem[];
  totalAmount: number;
}

interface SebakuStore {
  products: Product[];
  records: SaleRecord[];
  nextProductSeq: number;
  nextRecordSeq: number;
}

export const COOKIE_EMOJIS = ["🍪", "🍫", "🍵", "🍓", "🧈", "🥜", "🧁", "🍯"] as const;

const INITIAL_PRODUCTS: Product[] = [
  { id: "cookie-1", name: "세바쿠 초코칩 쿠키", price: 3500, emoji: "🍪" },
  { id: "cookie-2", name: "세바쿠 말차 마카다미아 쿠키", price: 4000, emoji: "🍵" },
  { id: "cookie-3", name: "세바쿠 스모어 쿠키", price: 4500, emoji: "🍫" },
];

declare global {
  var __sebakuStore: SebakuStore | undefined;
}

export function getStore(): SebakuStore {
  if (!globalThis.__sebakuStore) {
    globalThis.__sebakuStore = {
      products: INITIAL_PRODUCTS.map((p) => ({ ...p })),
      records: [],
      nextProductSeq: 4,
      nextRecordSeq: 1,
    };
  }
  return globalThis.__sebakuStore;
}

export function formatWon(amount: number): string {
  return `${amount.toLocaleString("ko-KR")}원`;
}

export function getKstDateParts(date: Date = new Date()): { kstDate: string; kstTime: string } {
  const kstDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  const kstTime = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);

  return { kstDate, kstTime };
}
