/** Shared site/API contract. One source of truth for both sides. */
export interface ServerStatus {
  server: string;
  online: boolean;
  loginOnline: boolean;
  charOnline: boolean;
  mapOnline: boolean;
  /** Null when no read-only DB is configured: show "—", never invent. */
  playersOnline: number | null;
  packetver: string;
  dataPin: string;
  checkedAtUnix: number;
}

export interface NewsItem {
  date: string;
  title: string;
  body: string;
  tag: string;
}

export interface NewsResponse {
  items: NewsItem[];
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface ApiError {
  error: string;
  message: string;
}

/** Auction House contract (friheim-api src/AuctionHouse.cs).
 * Item/card names are Gravity data and never shipped: IDs,
 * refine, cards, grade and random options only. */
export interface AhItemProps {
  refine: number;
  identified: boolean;
  broken: boolean;
  cards: number[];
  grade: number;
  options: { id: number; value: number; param: number }[];
}

export interface AhListing {
  id: number;
  mine: boolean;
  sellerName: string;
  itemId: number;
  amount: number;
  /** Zeny per unit. */
  price: number;
  props: AhItemProps;
  status: string;
  createdAt: string;
  expiresAt: string;
}

export interface AhOrder {
  id: number;
  mine: boolean;
  buyerName: string;
  itemId: number;
  amount: number;
  /** Zeny per unit; escrow = amount * price, held by the server. */
  price: number;
  escrow: number;
  status: string;
  createdAt: string;
  expiresAt: string;
}

export interface AhClaim {
  id: number;
  kind: "zeny" | "item";
  zeny: number;
  itemId: number;
  amount: number;
  props: AhItemProps;
  note: string;
  createdAt: string;
}

export interface AhHistoryEntry {
  id: number;
  kind: "buy" | "sell";
  itemId: number;
  amount: number;
  price: number;
  counterpart: string;
  createdAt: string;
}
