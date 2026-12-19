import { formatAppPrice } from "@/lib/market-product";
import { profilePhotoUrl } from "./profile-photo";
import type { SupabaseClient } from "@supabase/supabase-js";
import { formatMarketDistanceKm } from "@/lib/market-distance";
import {
  MARKET_POST_DETAIL_OTHER_ITEMS_MAX,
  type MarketPostDetail,
  type SellerOtherItem,
} from "@/lib/market-post-detail";
import { marketSuburbFromDbId } from "@/lib/market-suburb-ids";
import { COPY, type Locale } from "@/lib/site-i18n";
import { getPostImageUrl } from "@/lib/supabase/post-image-url";

const NUMBER_LOCALE: Record<Locale, string> = {
  en: "en-AU",
  "zh-Hans": "zh-CN",
  "zh-Hant": "zh-TW",
  ko: "ko-KR",
  ja: "ja-JP",
  vi: "vi-VN",
  fr: "fr-FR",
  es: "es-ES",
};

/** English ordinal suffix: 1→st, 2→nd, 3→rd, 11–13→th, else th. */
function ordinalSuffix(day: number): string {
  const tens = day % 100;
  if (tens >= 11 && tens <= 13) {
    return "th";
  }
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

/**
 * Day + month only (no time, no year), localized. English uses the Australian
 * ordinal form ("29th April"); other locales use their native day–month order
 * via Intl ("29 avril", "4月29日", "4월 29일").
 */
function formatListedAt(locale: Locale, iso: string | null | undefined): string | null {
  if (!iso) {
    return null;
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return null;
  }
  try {
    if (locale === "en") {
      const day = d.getDate();
      const month = new Intl.DateTimeFormat("en-AU", { month: "long" }).format(d);
      return `${day}${ordinalSuffix(day)} ${month}`;
    }
    return new Intl.DateTimeFormat(NUMBER_LOCALE[locale], {
      day: "numeric",
      month: "long",
    }).format(d);
  } catch {
    return null;
  }
}

function isRecent(createdAt: string | null | undefined): boolean {
  if (!createdAt) {
    return false;
  }
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) {
    return false;
  }
  return Date.now() - created < 3 * 24 * 60 * 60 * 1000;
}

function categoryText(raw: PostDetailRow): string | null {
  const top = raw.category_v2_top_name?.trim();
  const leaf = raw.category_v2_leaf_name?.trim();
  if (top) return leaf ? `${top} · ${leaf}` : top;
  return raw.category_name?.trim() || null;
}

/** The translated row's original wording, or null when the reader sees the seller's own. */
function originalWords(raw: PostDetailRow, locale: Locale): MarketPostDetail["original"] {
  const source = raw.translation_source_locale?.trim();
  const title = raw.original_title?.trim();
  if (!source || source === locale || !title) return null;
  const description = raw.original_description?.trim() || null;
  if (title === raw.title?.trim() && description === (raw.description?.trim() || null)) return null;
  return { title, description };
}

/** The app falls back the same way: v3 adds Trust Meter, v2 the original wording. */
const DETAIL_RPCS = ["get_post_detail_v3", "get_post_detail_v2", "get_post_detail"] as const;
/** PostgREST's "no such function", so an environment without the newer RPC still works. */
const MISSING_FUNCTION = "PGRST202";

/**
 * The website reads post details the same way the mobile app does: via the
 * `get_post_detail` + `get_seller_other_posts` SECURITY DEFINER RPCs (granted
 * to anon). They return localized, public-safe rows; for an anonymous caller
 * the auth.uid()-dependent fields (interest, distance, caller suburb) come
 * back null/false. See `fetch-market-listings.ts` for the feed equivalent.
 */

/** Row shape returned by `get_post_detail` (28 columns). */
type PostDetailRow = {
  id: number | string;
  seller_public_id?: string | null;
  seller_id?: string | null;
  status?: string | null;
  price_cents: number;
  created_at?: string | null;
  title?: string | null;
  description?: string | null;
  meetup_label?: string | null;
  category_slug?: string | null;
  category_name?: string | null;
  photo_paths?: string[] | null;
  seller_nickname?: string | null;
  seller_default_avatar?: string | null;
  seller_verified_suburb_name?: string | null;
  seller_verified_freshness?: string | null;
  seller_is_new_user?: boolean | null;
  seller_recently_online?: boolean | null;
  meetup_lat?: number | null;
  meetup_lng?: number | null;
  has_meetup_location?: boolean | null;
  distance_from_suburb_centroid_m?: number | null;
  caller_verified_suburb_name?: string | null;
  is_interested?: boolean | null;
  interest_count?: number | null;
  listing_suburb_id?: number | null;
  listing_suburb_name?: string | null;
  listing_suburb_centroid_lat?: number | null;
  listing_suburb_centroid_lng?: number | null;
  seller_photo_path?: string | null;
  category_v2_top_name?: string | null;
  category_v2_leaf_name?: string | null;
  share_token?: string | null;
  // v2: the seller's own words when the row was translated for p_locale.
  original_title?: string | null;
  original_description?: string | null;
  translation_source_locale?: string | null;
  // v3: Trust Meter.
  trust_score?: number | null;
  has_record?: boolean | null;
};

function isPostDetailRow(v: unknown): v is PostDetailRow {
  if (!v || typeof v !== "object") {
    return false;
  }
  const o = v as Record<string, unknown>;
  const idOk = typeof o.id === "string" || typeof o.id === "number";
  return idOk && typeof o.price_cents === "number";
}

/** Older seller rows omit the timestamp, status and suburb. */
type OtherPostRow = {
  created_at?: string | null;
  status?: string | null;
  suburb_name?: string | null;
  id: number | string;
  price_cents: number;
  thumbnail_path?: string | null;
  updated_at?: string | null;
  title?: string | null;
};

function isOtherPostRow(v: unknown): v is OtherPostRow {
  if (!v || typeof v !== "object") {
    return false;
  }
  const o = v as Record<string, unknown>;
  const idOk = typeof o.id === "string" || typeof o.id === "number";
  return idOk && typeof o.price_cents === "number";
}

/** p_post_id is a bigint; send a number when the id is purely numeric. */
function postIdArg(postId: string): string | number {
  if (/^\d+$/.test(postId)) {
    const n = Number(postId);
    if (Number.isSafeInteger(n)) {
      return n;
    }
  }
  return postId;
}

function photoUrlsFrom(paths: string[] | null | undefined): string[] {
  if (!Array.isArray(paths)) {
    return [];
  }
  return paths
    .map((p) => getPostImageUrl(p, null))
    .filter((u): u is string => typeof u === "string" && u.length > 0);
}

function mapPostRowToDetail(
  raw: PostDetailRow,
  options: { locale: Locale; sellerFallback: string; kmSuffix: string; freeLabel?: string },
  client: SupabaseClient,
): MarketPostDetail {
  const seller = raw.seller_nickname?.trim();
  const photoUrls = photoUrlsFrom(raw.photo_paths);
  const meetupPoint =
    raw.has_meetup_location &&
    typeof raw.meetup_lat === "number" &&
    typeof raw.meetup_lng === "number"
      ? { lat: raw.meetup_lat, lng: raw.meetup_lng }
      : null;
  const areaLabel =
    raw.listing_suburb_name?.trim() ||
    (typeof raw.listing_suburb_id === "number" && Number.isFinite(raw.listing_suburb_id)
      ? marketSuburbFromDbId(raw.listing_suburb_id)
      : null);
  const statusRaw = (raw.status ?? "").toString().trim();

  const photoPath = raw.seller_photo_path?.trim();

  return {
    id: String(raw.id),
    status: statusRaw || "available",
    priceCents: raw.price_cents,
    createdAt: raw.created_at ?? null,
    categoryText: categoryText(raw),
    seller: {
      publicId: raw.seller_public_id?.trim() || null,
      nickname: seller && seller.length > 0 ? seller : options.sellerFallback,
      photoUrl: profilePhotoUrl(client, photoPath),
      defaultAvatar: raw.seller_default_avatar?.trim() || null,
      suburb: raw.seller_verified_suburb_name?.trim() || null,
      trustScore: typeof raw.trust_score === "number" ? raw.trust_score : null,
      hasRecord: typeof raw.has_record === "boolean" ? raw.has_record : null,
    },
    shareToken: raw.share_token?.trim() || null,
    original: originalWords(raw, options.locale),
    viewCount: null,
    title: (raw.title ?? "").toString(),
    priceLabel: formatAppPrice(
      raw.price_cents,
      options.freeLabel ?? COPY[options.locale].homePriceFree,
    ),
    sellerLabel: seller && seller.length > 0 ? seller : options.sellerFallback,
    // The backend exposes only a default-avatar key (not a URL), so no image here.
    sellerAvatarUrl: null,
    sellerVerifiedSuburbLabel: raw.seller_verified_suburb_name?.trim() || null,
    sellerVerifiedAtLabel: raw.seller_verified_freshness?.trim() || null,
    distanceLabel: formatMarketDistanceKm(
      raw.distance_from_suburb_centroid_m ?? null,
      options.kmSuffix,
    ),
    meetupPoint,
    suburbId:
      typeof raw.listing_suburb_id === "number" && Number.isFinite(raw.listing_suburb_id)
        ? raw.listing_suburb_id
        : null,
    suburbCentroid:
      typeof raw.listing_suburb_centroid_lat === "number" &&
      typeof raw.listing_suburb_centroid_lng === "number"
        ? { lat: raw.listing_suburb_centroid_lat, lng: raw.listing_suburb_centroid_lng }
        : null,
    imageUrl: photoUrls[0] ?? null,
    photoUrls,
    isNew: isRecent(raw.created_at),
    areaLabel: areaLabel ?? null,
    listedAtLabel: formatListedAt(options.locale, raw.created_at),
    description: raw.description?.trim() || null,
    meetupLabel: raw.meetup_label?.trim() || null,
    categoryLabel: raw.category_name?.trim() || null,
    statusLabel: statusRaw.length > 0 ? statusRaw : "unknown",
    // get_post_detail does not return delivery info.
    otherItems: [],
  };
}

export async function fetchMarketPostDetail(
  client: SupabaseClient,
  options: {
    postId: string;
    locale: Locale;
    sellerFallback: string;
    kmSuffix: string;
    /** Localized listing price at zero. */
    freeLabel?: string;
  },
): Promise<{ detail: MarketPostDetail | null; errorMessage: string | null }> {
  try {
    const postId = options.postId.trim();
    if (
      !/^[1-9]\d*$/.test(postId) ||
      postId.length > 19 ||
      BigInt(postId) > BigInt("9223372036854775807")
    ) {
      return { detail: null, errorMessage: null };
    }

    const args = { p_post_id: postIdArg(postId), p_locale: options.locale };
    let data: unknown = null;
    for (const rpc of DETAIL_RPCS) {
      const result = await client.rpc(rpc, args);
      if (result.error?.code === MISSING_FUNCTION) continue;
      if (result.error) {
        return { detail: null, errorMessage: result.error.message };
      }
      data = result.data;
      break;
    }

    const row = Array.isArray(data) ? (data.length === 1 ? data[0] : null) : data;
    // Empty = not found / removed / blocked — treat as a clean 404.
    if (!row || !isPostDetailRow(row) || String(row.id) !== postId) {
      return { detail: null, errorMessage: null };
    }

    const detail = mapPostRowToDetail(row, options, client);

    // Everyone sees the view count in the app; a failure just leaves it out.
    const views = await client.rpc("get_post_view_count", { p_post_id: postIdArg(postId) });
    if (!views.error && typeof views.data === "number") {
      detail.viewCount = views.data;
    }

    const sellerId = row.seller_id?.toString().trim();
    if (sellerId) {
      const related = await client
        .rpc("get_user_listings", {
          p_user_id: sellerId,
          p_status: "available",
          p_locale: options.locale,
          p_offset: 0,
          p_limit: MARKET_POST_DETAIL_OTHER_ITEMS_MAX + 1,
        })
        .select("id,price_cents,title,thumbnail_path,updated_at,created_at,status,suburb_name");
      const other = related.error
        ? await client.rpc("get_seller_other_posts", {
            p_seller_id: sellerId,
            p_exclude_post_id: postIdArg(postId),
            p_locale: options.locale,
            p_limit: MARKET_POST_DETAIL_OTHER_ITEMS_MAX,
          })
        : related;
      const rows: unknown[] = Array.isArray(other.data) ? other.data : [];
      detail.otherItems = rows
        .filter(isOtherPostRow)
        .filter(
          (item) =>
            String(item.id) !== postId &&
            (!item.status || item.status === "available" || item.status === "reserved"),
        )
        .slice(0, MARKET_POST_DETAIL_OTHER_ITEMS_MAX)
        .map(
          (r): SellerOtherItem => ({
            id: String(r.id),
            title: r.title ?? "",
            priceCents: r.price_cents,
            suburbName: r.suburb_name ?? null,
            status: r.status ?? "available",
            createdAt: r.created_at ?? null,
            imageUrl: getPostImageUrl(r.thumbnail_path, r.updated_at),
          }),
        );
    }

    return { detail, errorMessage: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { detail: null, errorMessage: msg };
  }
}
