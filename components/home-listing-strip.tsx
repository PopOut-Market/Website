"use client";

import { MarketProductCard } from "./market-product-card";
import { useSiteShell } from "@/components/site-chrome-context";
import type { FeedListing } from "@/lib/supabase/server-feed";
import { suburbDisplayName } from "@/lib/suburb-display";

/**
 * Real listings, server-rendered.
 *
 * This replaces a hard-coded showcase of eight invented items — "iPhone 14 Pro
 * $890", "Smart Watch $210", a fake chat between "Tom" and "Soojung" — which was
 * roughly 40% of the homepage's visible characters and was the *only* inventory
 * a non-JavaScript crawler ever saw. The rows here come from `get_home_feed` at
 * render time, already translated into the page's locale by the database.
 *
 * Titles are user-submitted, so each card carries `rel="nofollow"` on its link
 * and the listing pages themselves are `noindex, follow`.
 */
export function HomeListingStrip({ listings }: { listings: FeedListing[] }) {
  const { localizePath, t } = useSiteShell();

  if (listings.length === 0) {
    // No invented fallback. An empty strip is honest; fake stock is not.
    return null;
  }

  return (
    <ul
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      aria-label={t.marketFeedListAria}
    >
      {listings.map((listing) => (
        <li key={listing.id}>
          <MarketProductCard
            product={listing}
            regionLabel={listing.suburbName && suburbDisplayName(listing.suburbName)}
            href={localizePath(`/market/p/${encodeURIComponent(listing.id)}`)}
            nofollow
            sizes="(max-width:640px) 48vw, (max-width:1024px) 30vw, 180px"
          />
        </li>
      ))}
    </ul>
  );
}
