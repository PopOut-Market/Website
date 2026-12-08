"use client";

import { useCallback, useState } from "react";
import { HousingCard } from "@/components/housing-card";
import { ListingFeed } from "@/components/listing-feed";
import type { HousingCardCopy } from "@/lib/housing-card-copy";
import {
  parseHousingFeed,
  type HousingCursor,
  type HousingFeedPage,
} from "@/lib/housing-feed";
import type { Locale, SiteCopy } from "@/lib/site-i18n";
import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from "@/lib/supabase/browser-client";

export function HousingFeed({
  suburbId,
  stateCode,
  timeZone,
  areaLabel,
  initial,
  locale,
  t,
  copy,
  listingHref,
}: {
  suburbId: number;
  stateCode: string;
  timeZone: string;
  areaLabel: string;
  /** The server's first page for Melbourne's default area, shown until the browser's own. */
  initial?: HousingFeedPage;
  locale: Locale;
  t: SiteCopy;
  copy: HousingCardCopy;
  listingHref: (id: string) => string;
}) {
  const [seed] = useState(() => Math.floor(Math.random() * 0x7fffffff));

  const fetchPage = useCallback(
    async (cursor: HousingCursor) => {
      const client = getSupabaseBrowserClient();
      const { data, error } = await client.rpc("get_ranked_housing_feed", {
        p_suburb_id: suburbId,
        p_jitter_seed: seed,
        p_cursor: cursor,
        p_state_code: stateCode,
      });
      if (error) throw new Error(error.message);
      return parseHousingFeed(data);
    },
    [suburbId, stateCode, seed],
  );

  return (
    <ListingFeed
      initial={initial?.items.length ? { items: initial.items, next: null } : undefined}
      configured={isSupabaseBrowserConfigured()}
      refreshOnMount
      fetchPage={fetchPage}
      gridClass="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      t={t}
      emptyState={
        <p className="rounded-3xl bg-[#f3f3f3] px-6 py-16 text-center text-lg font-semibold text-pop-ink">
          {copy.emptyTitle.replace("{area}", areaLabel)}
        </p>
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
