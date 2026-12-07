import type { MarketCardProduct } from "./market-product";

/** Max listings in “More from this seller”: the app shows up to 10 (the RPC default). */
export const MARKET_POST_DETAIL_OTHER_ITEMS_MAX = 10;

/** Single listing for the market detail route (`/market/p/[postId]`). */
export type SellerOtherItem = MarketCardProduct & {
  id: string;
  suburbName: string | null;
};

/** The person selling, as the app's seller card shows them. */
export type ListingSeller = {
  publicId?: string | null;
  nickname: string;
  /** Uploaded profile photo, when there is one. */
  photoUrl: string | null;
  /** One of the app's animal avatars (cockatoo, kangaroo, koala, quokka, wombat). */
  defaultAvatar: string | null;
  /** The suburb their location check confirmed. */
  suburb: string | null;
  trustScore: number | null;
  /** False for someone with no Trust Meter record yet ("New user"). */
  hasRecord: boolean | null;
};

export type MarketPostDetail = {
  id: string;
  /** available, reserved or sold: the RPC returns no other listing. */
  status: string;
  priceCents: number;
  createdAt: string | null;
  /** "{top} · {leaf}", or the top category alone, or the older category name. */
  categoryText: string | null;
  seller: ListingSeller;
  shareToken: string | null;
  /** The seller's own words, when the listing was translated for this reader. */
  original: { title: string; description: string | null } | null;
  viewCount: number | null;
  title: string;
  priceLabel: string;
  sellerLabel: string;
  sellerAvatarUrl: string | null;
  sellerVerifiedSuburbLabel: string | null;
  sellerVerifiedAtLabel: string | null;
  distanceLabel: string;
  meetupPoint: { lat: number; lng: number } | null;
  suburbId: number | null;
  suburbCentroid: { lat: number; lng: number } | null;
  imageUrl: string | null;
  photoUrls: string[];
  isNew: boolean;
  areaLabel: string | null;
  listedAtLabel: string | null;
  description: string | null;
  meetupLabel: string | null;
  categoryLabel: string | null;
  statusLabel: string;
  otherItems: SellerOtherItem[];
};
