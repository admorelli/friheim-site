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
