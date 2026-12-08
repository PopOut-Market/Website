"use client";

import { ListingFeed } from "@/components/listing-feed";
import { toLocalePath } from "@/lib/site-locale-routing";
import { MarketProductCard } from "@/components/market-product-card";
import { createMockMarketProducts } from "@/lib/market-mock";
import { MARKET_PAGE_SIZE as PAGE_SIZE, type MarketCardProduct } from "@/lib/market-product";
import type { Locale, SiteCopy } from "@/lib/site-i18n";
import { fetchMarketListings } from "@/lib/supabase/fetch-market-listings";
import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from "@/lib/supabase/browser-client";
import { useCallback, useMemo, useState } from "react";

type GridItem = MarketCardProduct & { id: string; suburbLabel?: string | null };

type MarketFeedProps = {
  categoryTopId?: number;
  emptyState?: React.ReactNode;
  suburbId: number;
  suburbName: string;
  /** The browsed city's state, which keeps the feed inside that city. */
  stateCode?: string;
  locale: Locale;
  t: SiteCopy;
  /**
   * Listings fetched on the server for the default suburb.
   *
   * They exist so `/market` is not an empty page to anything that does not run
   * JavaScript — which is every AI retrieval crawler, and was Googlebot too
   * while `robots.txt` still blocked `/_next`. Rendering them here rather than
   * in a second block above the feed means the page has ONE list instead of a
   * crawler copy and a human copy sitting on top of each other.
   *
   * The client still fetches on mount and replaces them; these are the first
   * paint, not the source of truth.
   */
  initialItems?: GridItem[];
};

/**
 * Fetch one extra row to learn whether another page exists.
 *
 * `get_home_feed` returns rows and no total, so "is there a next page" cannot be
 * asked directly. Asking for 26 and rendering 25 answers it exactly, with no
 * second query and no guessed page count. The RPC caps `p_limit` at 50, so this
 * is comfortably inside it.
 */
const PROBE_SIZE = PAGE_SIZE + 1;

const GRID_CLASS =
  "grid w-full list-none auto-rows-fr grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4";

export function MarketFeed({
  suburbId,
  suburbName,
  stateCode,
  locale,
  t,
  initialItems,
  categoryTopId,
  emptyState,
}: MarketFeedProps) {
  const mockProducts = useMemo(
    () => createMockMarketProducts(locale, t.marketDemoSeller, t.marketKmShort),
    [locale, t.marketDemoSeller, t.marketKmShort],
  );

  const configured = isSupabaseBrowserConfigured();

  const [seed] = useState(() => Math.floor(Math.random() * 0x7fffffff));
  const fetchPage = useCallback(
    async (cursor: number | null) => {
      const offset = cursor ?? 0;
      const { products, errorMessage, hasLocalListing } = await fetchMarketListings(
        getSupabaseBrowserClient(),
        {
          suburbId,
          locale,
          sellerFallback: t.marketDemoSeller,
          kmSuffix: t.marketKmShort,
          freeLabel: t.homePriceFree,
          offset,
          limit: PROBE_SIZE,
          jitterSeed: seed,
          stateCode,
          categoryTopId,
        },
      );
      if (errorMessage !== null) throw new Error(errorMessage);
      return {
        items: products.slice(0, PAGE_SIZE),
        next: products.length > PAGE_SIZE ? offset + PAGE_SIZE : null,
        notice:
          !categoryTopId && hasLocalListing === false
            ? t.marketNearbyNotice.replace("{suburb}", suburbName)
            : undefined,
      };
    },
    [suburbId, locale, t, seed, stateCode, categoryTopId, suburbName],
  );

  if (!configured && !categoryTopId) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-8 mobile:pt-6">
        <div className="mb-4 rounded-2xl border border-black/10 border-l-4 border-l-warning bg-surface-base px-4 py-3 text-left text-xs text-black/55 shadow-card sm:text-sm">
          <p className="font-semibold text-pop-ink">{t.marketSupabaseNotConfiguredTitle}</p>
          <p className="mt-1 text-black/55">{t.marketSupabaseNotConfiguredBody}</p>
        </div>
        <ul className={GRID_CLASS} aria-label={t.marketFeedListAria}>
          {mockProducts.map((product) => (
            <li key={product.id} className="min-w-0">
              <MarketProductCard
                product={product}
                regionLabel={product.suburbLabel ?? suburbName}
                href={toLocalePath(`/market/p/${encodeURIComponent(product.id)}`, locale)}
                nofollow
              />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <ListingFeed<GridItem, number>
      initial={
        initialItems && (initialItems.length || categoryTopId)
          ? {
              items: initialItems.slice(0, PAGE_SIZE),
              next: initialItems.length > PAGE_SIZE ? PAGE_SIZE : null,
            }
          : undefined
      }
      configured={configured}
      refreshOnMount={!(categoryTopId && initialItems)}
      fetchPage={fetchPage}
      className="relative flex min-h-0 flex-1 flex-col overflow-y-auto pt-8 mobile:pt-6"
      gridClass={GRID_CLASS}
      listLabel={t.marketFeedListAria}
      t={t}
      emptyState={emptyState}
      renderCard={(product) => (
        <MarketProductCard
          product={product}
          regionLabel={product.suburbLabel ?? suburbName}
          href={toLocalePath(`/market/p/${encodeURIComponent(product.id)}`, locale)}
          nofollow
          titleAs="h3"
        />
      )}
      skeletons={<MarketSkeletons />}
    />
  );
}

function MarketSkeletons() {
  return Array.from({ length: 8 }).map((_, i) => (
    <li key={i} aria-hidden="true" className="market-product-card motion-safe:animate-pulse">
      <div className="market-card-photo" />
      <div className="market-card-body">
        <div className="market-card-title">
          <div className="h-4 w-3/4 rounded bg-gray-200" />
        </div>
        <div className="market-card-row">
          <strong className="w-1/2">
            <i className="inline-block h-3 w-full rounded bg-gray-200" />
          </strong>
          <span>&nbsp;</span>
        </div>
      </div>
    </li>
  ));
}
