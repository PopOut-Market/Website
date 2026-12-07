import { parseHousingFeed } from "@/lib/housing-feed";
import { getSharePreviewSupabaseClient } from "./share-preview-client";
import { profilePhotoUrl } from "./profile-photo";

export type SellerItem = {
  id: number | string;
  title: string;
  price_cents: number;
  suburb_name: string | null;
  thumbnail_path: string | null;
  created_at: string;
};

type SellerPageRow = {
  public_id: string;
  nickname: string;
  default_avatar: string | null;
  photo_path: string | null;
  user_number: number | null;
  joined_at: string | null;
  recently_online: boolean;
  verified_suburb_name: string | null;
  last_location_verified_at: string | null;
  verified_freshness: string | null;
  trust_score: number | null;
  has_record: boolean | null;
  available: SellerItem[];
  available_count: number;
  sold: (SellerItem & { sold_at: string | null })[];
  sold_count: number;
  housing: unknown[];
  housing_count: number;
};

export async function getPublicSeller(publicId: string) {
  const client = getSharePreviewSupabaseClient();
  const { data, error } = await client.rpc("get_public_seller_page", { p_public_id: publicId });
  if (error) throw new Error("Could not load public seller page");
  if (!data) return null;
  const row = data as SellerPageRow;
  return {
    ...row,
    photoUrl: profilePhotoUrl(client, row.photo_path),
    housing: parseHousingFeed({ items: row.housing }).items,
  };
}

export type PublicSeller = NonNullable<Awaited<ReturnType<typeof getPublicSeller>>>;
