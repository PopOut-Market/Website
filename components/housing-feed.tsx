"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HousingCard } from "@/components/housing-card";
import { MarketPagination } from "@/components/market-pagination";
import type { HousingCardCopy } from "@/lib/housing-card-copy";
import {
  parseHousingFeed,
  type HousingCursor,
  type HousingFeedItem,
  type HousingFeedPage,
} from "@/lib/housing-feed";
import type { HousingKind } from "@/lib/housing-rent";
import type { Locale, SiteCopy } from "@/lib/site-i18n";
import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from "@/lib/supabase/browser-client";

/**
 * The rent listings for one area, in the app's order: `get_ranked_housing_feed`
 * ranks a city's listings by recency and distance from the area, 30 a page, share
 * and rent mixed, and the app keeps the mode it is showing. Pages follow the RPC's
 * cursor; the numbers grow as pages are reached, as on /market.
 */

/** Pages of the other mode are skipped through, up to this many, to fill one page. */
const MAX_SKIPPED_PAGES = 5;

function newSeed() {
  return Math.floor(Math.random() * 0x7fffffff);
}

type Phase = "loading" | "list" | "empty" | "error";

export function HousingFeed({
  suburbId,
  stateCode,
  timeZone,
  areaLabel,
  mode,
  initial,
  locale,
  t,
  copy,
  listingHref,
}: {
  suburbId: number;
  stateCode: string;
  timeZone: string;
  /** For the empty state: "No rooms in {suburb} yet". */
  areaLabel: string;
  mode: HousingKind;
  /** The server's first page for Melbourne's default area, shown until the browser's own. */
  initial?: HousingFeedPage;
  locale: Locale;
  t: SiteCopy;
  copy: HousingCardCopy;
  listingHref: (id: string) => string;
}) {
  const seed = useRef(newSeed());
  const generation = useRef(0);
  /** cursors[n] opens page n + 1; page 1 opens with null. */
  const [cursors, setCursors] = useState<HousingCursor[]>([null]);
  const [page, setPage] = useState(1);
  /** The furthest page reached, so stepping back keeps the later numbers. */
  const [reached, setReached] = useState(1);
  const [items, setItems] = useState<HousingFeedItem[]>(
    () => initial?.items.filter((item) => item.kind === mode) ?? [],
  );
  const [hasNext, setHasNext] = useState(false);
  const [phase, setPhase] = useState<Phase>(items.length ? "list" : "loading");
  const busy = phase === "loading";

  /** One page of this mode, starting at `cursor`. */
  const fetchPage = useCallback(
    async (cursor: HousingCursor) => {
      const client = getSupabaseBrowserClient();
      let next = cursor;
      for (let skipped = 0; ; skipped++) {
        const { data, error } = await client.rpc("get_ranked_housing_feed", {
          p_suburb_id: suburbId,
          p_jitter_seed: seed.current,
          p_cursor: next,
          p_state_code: stateCode,
        });
        if (error) throw new Error(error.message);
        const parsed = parseHousingFeed(data);
        const mine = parsed.items.filter((item) => item.kind === mode);
        if (mine.length || !parsed.next || skipped >= MAX_SKIPPED_PAGES) {
          return { items: mine, next: parsed.next };
        }
        next = parsed.next;
      }
    },
    [suburbId, stateCode, mode],
  );

  const show = useCallback(
    async (target: number, from: HousingCursor[]) => {
      if (!isSupabaseBrowserConfigured()) return;
      const run = ++generation.current;
      setPhase("loading");
      try {
        const result = await fetchPage(from[target - 1] ?? null);
        if (run !== generation.current) return;
        setItems(result.items);
        setHasNext(Boolean(result.next));
        // Same cursor, seed and area give the same next page, so a cursor already
        // known stays; the list ends where a page has no next.
        const known = [...from];
        if (result.next) known[target] ??= result.next;
        else known.length = target;
        setCursors(known);
        setPage(target);
        setReached((current) =>
          target === 1 && from.length === 1 ? 1 : Math.max(current, target),
        );
        setPhase(result.items.length ? "list" : "empty");
      } catch {
        if (run === generation.current) setPhase("error");
      }
    },
    [fetchPage],
  );

  // A new area, city or mode starts again from the first page.
  useEffect(() => {
    seed.current = newSeed();
    void show(1, [null]);
  }, [show]);

  const goTo = (target: number) => {
    if (busy || target < 1 || target > cursors.length) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    void show(target, cursors);
  };

  if (phase === "error") {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="text-sm text-black/55">{t.marketSupabaseLoadError}</p>
        <button
          type="button"
          onClick={() => void show(page, cursors)}
          className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
        >
          {t.marketSupabaseRetry}
        </button>
      </div>
    );
  }

  if (phase === "empty") {
    const title = mode === "rooms" ? copy.shareEmptyTitle : copy.rentEmptyTitle;
    const body = mode === "rooms" ? copy.shareEmptyBody : copy.rentEmptyBody;
    return (
      <div className="flex flex-col items-center gap-2 rounded-3xl bg-[#f3f3f3] px-6 py-16 text-center">
        <p className="text-lg font-semibold text-black">{title.replace("{suburb}", areaLabel)}</p>
        <p className="max-w-sm text-sm text-black/55">{body}</p>
      </div>
    );
  }

  return (
    <div aria-busy={busy}>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {busy
          ? Array.from({ length: 6 }, (_, index) => (
              <li
                key={index}
                aria-hidden="true"
                className="rent-card overflow-hidden motion-safe:animate-pulse"
              >
                <div className="rent-media bg-gray-200" />
                <div className="rent-body">
                  <div className="flex h-8 items-center">
                    <div className="h-4 w-3/4 rounded bg-gray-200" />
                  </div>
                  <div className="flex h-5 items-center">
                    <div className="h-3 w-1/2 rounded bg-gray-200" />
                  </div>
                </div>
              </li>
            ))
          : items.map((item) => (
              <li key={item.id} className="min-w-0">
                <HousingCard
                  item={item}
                  href={listingHref(item.id)}
                  copy={copy}
                  locale={locale}
                  timeZone={timeZone}
                />
              </li>
            ))}
      </ul>
      <MarketPagination
        page={page}
        knownPages={reached}
        hasNext={hasNext}
        busy={busy}
        onGo={goTo}
        t={t}
      />
    </div>
  );
}
