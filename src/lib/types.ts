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
 * refine, cards, grade and random options only.
 * Multi-unit prices (Allan, 2026-12-27): zeny, barter items,
 * episode coins/tokens and other valuables, Blessings, credits
 * earned in game; cosmetics are a separate segment. The unit
 * catalog is extensible — unknown ids render/filter as-is.
 * Only zeny is webBuy today; other units trade in game. */
export interface AhCurrency {
  id: string;
  kind: string;
  label: string;
  itemId: number | null;
  webBuy: boolean;
  inGameOnly: boolean;
}
export type AhSegment = "standard" | "cosmetic";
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
  /** Amount of `currency` per unit. */
  price: number;
  currency: AhCurrency;
  segment: AhSegment;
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
  /** Amount of `currency` per unit; escrow = amount * price. */
  price: number;
  currency: AhCurrency;
  segment: AhSegment;
  escrow: number;
  status: string;
  createdAt: string;
  expiresAt: string;
}

export interface AhClaim {
  id: number;
  kind: string;
  zeny: number;
  itemId: number;
  amount: number;
  currency: AhCurrency;
  segment: AhSegment;
  /** Quantity of the unit waiting (zeny column or amount). */
  currencyAmount: number;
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
  currency: AhCurrency;
  segment: AhSegment;
  counterpart: string;
  createdAt: string;
}
