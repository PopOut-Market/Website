import { getPostImageUrl } from "@/lib/supabase/post-image-url";

export type FeedListing = {
  status: string | null;
  id: string;
  title: string;
  priceCents: number;
  suburbName: string | null;
  categorySlug: string | null;
  imageUrl: string | null;
  createdAt: string | null;
};

export type HomeFeedRow = {
  id: number | string;
  title: string | null;
  price_cents: number | null;
  suburb_name: string | null;
  category_slug: string | null;
  thumbnail_path: string | null;
  updated_at: string | null;
  created_at: string | null;
  status: string | null;
};

export function toListing(raw: HomeFeedRow): FeedListing | null {
  const id = raw?.id;
  const title = (raw?.title ?? "").toString().trim();
  if (id === undefined || id === null || !title) return null;
  return {
    id: String(id),
    title,
    priceCents: typeof raw.price_cents === "number" ? raw.price_cents : 0,
    suburbName: raw.suburb_name?.toString().trim() || null,
    categorySlug: raw.category_slug?.toString().trim() || null,
    imageUrl: getPostImageUrl(raw.thumbnail_path, raw.updated_at),
    createdAt: raw.created_at ?? null,
    status: raw.status ?? null,
  };
}
