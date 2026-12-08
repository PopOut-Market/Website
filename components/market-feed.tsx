"use client";

import { MarketPagination } from "@/components/market-pagination";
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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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

type Phase = "skeleton" | "list" | "empty" | "error";

function newSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff);
}

/** Append only ids not seen before (mutates `seen`). */
function dedupe(products: GridItem[], seen: Set<string>): GridItem[] {
  const out: GridItem[] = [];
  for (const product of products) {
    if (!seen.has(product.id)) {
      seen.add(product.id);
      out.push(product);
    }
  }
  return out;
}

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

  // Seeded from the server render so the first paint is real listings, not a
  // skeleton — and so the server HTML and the client's first render agree.
  const [items, setItems] = useState<GridItem[]>(initialItems?.slice(0, PAGE_SIZE) ?? []);
  const [hasLocalListing, setHasLocalListing] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<Phase>(
    initialItems?.length
      ? "list"
      : categoryTopId && initialItems
        ? "empty"
        : categoryTopId && !configured
          ? "error"
          : "skeleton",
  );
  /** 1-indexed. */
  const [page, setPage] = useState(1);
  const serverHasNext = (initialItems?.length ?? 0) > PAGE_SIZE;
  const [hasNext, setHasNext] = useState(serverHasNext);
  /** Highest page confirmed to exist, so the control never invents one. */
  const [knownPages, setKnownPages] = useState(serverHasNext ? 2 : 1);

  // Invalidates in-flight responses after suburb/locale changes (and concurrent loads).
  const genRef = useRef(0);

  const seedRef = useRef<number | null>(null);
  const loadingRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  if (seedRef.current === null) {
    seedRef.current = newSeed();
  }

  const loadPage = useCallback(
    async (target: number) => {
      if (!isSupabaseBrowserConfigured()) {
        return;
      }
      const gen = ++genRef.current;
      if (categoryTopId && initialItems && target === 1) {
        loadingRef.current = false;
        setItems(initialItems.slice(0, PAGE_SIZE));
        setHasNext(serverHasNext);
        setPage(1);
        setPhase(initialItems.length ? "list" : "empty");
        return;
      }
      loadingRef.current = true;
      setPhase("skeleton");
      try {
        const client = getSupabaseBrowserClient();
        const {
          products,
          hasLocalListing: hll,
          errorMessage,
        } = await fetchMarketListings(client, {
          suburbId,
          locale,
          sellerFallback: t.marketDemoSeller,
          kmSuffix: t.marketKmShort,
          freeLabel: t.homePriceFree,
          offset: (target - 1) * PAGE_SIZE,
          // One extra row, purely to answer "is there a next page".
          limit: PROBE_SIZE,
          jitterSeed: seedRef.current!,
          stateCode,
          categoryTopId,
        });
        if (gen !== genRef.current) {
          return;
        }
        if (errorMessage) {
          setPhase("error");
          return;
        }

        const more = products.length > PAGE_SIZE;
        // Dedupe within the page only. Pages are now independent windows over a
        // stable ordering, so there is no cross-page `seen` set to maintain —
        // and keeping one would wrongly blank a row that legitimately appears
        // on the page you navigated back to.
        const visible = dedupe(products.slice(0, PAGE_SIZE), new Set());

        setHasNext(more);
        setKnownPages((prev) => Math.max(prev, more ? target + 1 : target));
        setItems(visible);
        setHasLocalListing(hll);
        setPage(target);
        setPhase(visible.length ? "list" : "empty");
      } catch {
        if (gen === genRef.current) {
          setPhase("error");
        }
      } finally {
        if (gen === genRef.current) {
          loadingRef.current = false;
        }
      }
    },
    [
      suburbId,
      stateCode,
      locale,
      t.marketDemoSeller,
      t.marketKmShort,
      t.homePriceFree,
      categoryTopId,
      initialItems,
      serverHasNext,
    ],
  );

  const goToPage = useCallback(
    (target: number) => {
      if (target < 1 || loadingRef.current) {
        return;
      }
      // Another page starts at the top of the page, as opening a new page would,
      // including a step back to page 1. The window is what scrolls here; the feed
      // is only its own scroll area if a layout ever gives it a fixed height.
      window.scrollTo({ top: 0, behavior: "instant" });
      scrollRef.current?.scrollTo({ top: 0 });
      void loadPage(target);
    },
    [loadPage],
  );

  const refresh = useCallback(() => {
    seedRef.current = newSeed();
    setKnownPages(1);
    void loadPage(1);
  }, [loadPage]);

  useEffect(() => {
    if (!configured) {
      return;
    }
    if (categoryTopId && initialItems) return;
    // A different suburb is a different result set, so paging restarts at 1.
    setKnownPages(1);
    void loadPage(1);
  }, [suburbId, locale, configured, loadPage, categoryTopId, initialItems]);

  if (!configured && !categoryTopId) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-8 mobile:pt-6">
        <div className="mb-4 rounded-2xl border border-black/10 border-l-4 border-l-warning bg-surface-base px-4 py-3 text-left text-xs text-black/55 shadow-card sm:text-sm">
          <p className="font-semibold text-black">{t.marketSupabaseNotConfiguredTitle}</p>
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
    <div
      ref={scrollRef}
      className="relative flex min-h-0 flex-1 flex-col overflow-y-auto pt-8 mobile:pt-6"
      aria-busy={phase === "skeleton"}
    >
      {phase === "skeleton" ? (
        <ul className={GRID_CLASS} role="status" aria-label={t.marketSupabaseLoadingAria}>
          {Array.from({ length: 8 }).map((_, i) => (
            <li
              key={i}
              aria-hidden="true"
              className="market-product-card motion-safe:animate-pulse"
            >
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
          ))}
        </ul>
      ) : null}

      {phase === "error" ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
          <p className="max-w-md text-sm text-black/55">{t.marketSupabaseLoadError}</p>
          <button
            type="button"
            onClick={refresh}
            className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-600 active:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            {t.marketSupabaseRetry}
          </button>
        </div>
      ) : null}

      {phase === "empty"
        ? (emptyState ?? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center">
              <p className="max-w-md text-sm text-black/55">{t.marketSupabaseEmpty}</p>
              <button
                type="button"
                onClick={refresh}
                className="rounded-xl border border-black/10 bg-surface-base px-4 py-2 text-sm font-semibold text-black transition-colors hover:border-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
              >
                {t.marketSupabaseRetry}
              </button>
            </div>
          ))
        : null}

      {phase === "list" ? (
        <>
          {!categoryTopId && hasLocalListing === false ? (
            <div className="mb-3 rounded-2xl bg-surface-raised px-4 py-2.5 text-center text-xs text-black/60 sm:text-sm">
              {t.marketNearbyNotice.replace("{suburb}", suburbName)}
            </div>
          ) : null}
          <ul className={GRID_CLASS} aria-label={t.marketFeedListAria}>
            {items.map((product) => (
              <li key={product.id} className="min-w-0">
                <MarketProductCard
                  product={product}
                  regionLabel={product.suburbLabel ?? suburbName}
                  href={toLocalePath(`/market/p/${encodeURIComponent(product.id)}`, locale)}
                  nofollow
                  titleAs="h3"
                />
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {(phase === "list" || phase === "skeleton") && (
        <MarketPagination
          page={page}
          knownPages={knownPages}
          hasNext={hasNext}
          busy={phase === "skeleton"}
          onGo={goToPage}
          t={t}
        />
      )}
    </div>
  );
}
