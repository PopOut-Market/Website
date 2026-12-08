export const MARKET_PAGE_SIZE = 25;

export type MarketCardProduct = {
  title: string;
  priceCents: number;
  imageUrl: string | null;
  createdAt: string | null;
  status: string | null;
};

/** Format a listing title for display while preserving ellipses and the original listing data. */
export function listingHeading(title: string): string {
  return title.trimEnd().replace(/(?<!\.)[.。]$/, "");
}

/**
 * The app's price format (formatPrice.ts): `$1,234` for whole dollars, `$12.50`
 * otherwise, the reader's word for free at zero. Always AUD.
 */
export function formatAppPrice(cents: number, freeLabel: string): string {
  if (!cents || cents <= 0) return freeLabel;
  const whole = cents % 100 === 0;
  return `$${(cents / 100).toLocaleString("en-AU", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })}`;
}

/** Normalized item for the Market grid (demo or Supabase). */
export type MarketProduct = MarketCardProduct & {
  id: string;
  priceLabel: string;
  distanceLabel: string;
  sellerLabel: string;
  isNew: boolean;
  /** The listing's own suburb (RPC `suburb_name`) — each card shows its own, not the browsed one. */
  suburbLabel?: string | null;
  /** Parsed meet-up coordinates when available (used with browser geolocation for km). */
  meetupPoint?: { lat: number; lng: number } | null;
};
