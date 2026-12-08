"use client";

import { useCallback, useState } from "react";
import { HousingCard } from "@/components/housing-card";
import { ListingFeed } from "@/components/listing-feed";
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
 * and rent mixed. Filter each page to the selected mode and follow its cursor.
 */

/** Pages of the other mode are skipped through, up to this many, to fill one page. */
const MAX_SKIPPED_PAGES = 5;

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
  const [seed] = useState(() => Math.floor(Math.random() * 0x7fffffff));

  /** One page of this mode, starting at `cursor`. */
  const fetchPage = useCallback(
    async (cursor: HousingCursor) => {
      const client = getSupabaseBrowserClient();
      let next = cursor;
      for (let skipped = 0; ; skipped++) {
        const { data, error } = await client.rpc("get_ranked_housing_feed", {
          p_suburb_id: suburbId,
          p_jitter_seed: seed,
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
    [suburbId, stateCode, mode, seed],
  );

  const items = initial?.items.filter((item) => item.kind === mode);
  const title = mode === "rooms" ? copy.shareEmptyTitle : copy.rentEmptyTitle;
  const body = mode === "rooms" ? copy.shareEmptyBody : copy.rentEmptyBody;
  return (
    <ListingFeed
      initial={items?.length ? { items, next: null } : undefined}
      configured={isSupabaseBrowserConfigured()}
      refreshOnMount
      fetchPage={fetchPage}
      gridClass="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      t={t}
      emptyState={
        <div className="flex flex-col items-center gap-2 rounded-3xl bg-[#f3f3f3] px-6 py-16 text-center">
          <p className="text-lg font-semibold text-pop-ink">{title.replace("{suburb}", areaLabel)}</p>
          <p className="max-w-sm text-sm text-black/55">{body}</p>
        </div>
      }
      renderCard={(item) => (
        <HousingCard
          item={item}
          href={listingHref(item.id)}
          copy={copy}
          locale={locale}
          timeZone={timeZone}
        />
      )}
      skeletons={<HousingSkeletons />}
    />
  );
}

function HousingSkeletons() {
  return Array.from({ length: 6 }, (_, index) => (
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
  ));
}
