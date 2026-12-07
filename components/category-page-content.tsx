"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { BackNavLink } from "./back-nav-link";
import { CityAreaPicker } from "./city-area-picker";
import { MarketCategoryLinks } from "./market-category-links";
import { MarketFeed } from "./market-feed";
import { useSiteShell } from "./site-chrome-context";
import { CATEGORY_COPY, type MarketCategory } from "@/lib/market-categories";
import { INNER_MAX, SHELL_X } from "@/lib/site-config";
import { feedSuburbName } from "@/lib/suburb-display";
import type { FeedListing } from "@/lib/feed-listing";
import { useCityArea } from "@/lib/use-city-area";

export function CategoryPageContent({
  category,
  listings,
}: {
  category: MarketCategory;
  listings: FeedListing[] | null;
}) {
  const { locale, localizePath, t } = useSiteShell();
  const area = useCityArea();
  const copy = CATEGORY_COPY[locale];
  const name = category.name[locale];
  const suburb = feedSuburbName(area.city, area.selected);
  const defaultArea =
    area.cityId === "melbourne" && area.selected.id === area.city.defaultSuburb.id;
  const seed = useMemo(
    () => listings?.map((item) => ({ ...item, suburbLabel: item.suburbName })),
    [listings],
  );
  const market = localizePath("/market");
  return (
    <>
      <section
        className={`${SHELL_X} browse-feed flex min-h-0 flex-1 flex-col bg-surface-raised pt-10 mobile:pt-6`}
      >
        <div className={`${INNER_MAX} flex min-h-0 flex-1 flex-col`}>
          <BackNavLink href={market} className="mb-2 self-start">
            {copy.allSecondhand}
          </BackNavLink>
          <CityAreaPicker
            area={area}
            kind="market"
            categoryHeading={copy.nearHeading.replace("{cat}", name)}
          />
          <MarketFeed
            key={`${category.slug}:${locale}:${area.cityId}:${area.selected.id}`}
            categoryTopId={category.topId}
            suburbId={area.selected.id}
            suburbName={suburb}
            stateCode={defaultArea ? undefined : area.city.stateCode}
            initialItems={defaultArea ? seed : undefined}
            locale={locale}
            t={t}
            emptyState={
              <div
                className="flex flex-col items-center gap-4 rounded-[20px] bg-white px-6 py-8 text-center"
                role="status"
              >
                <Image
                  src="/images/illustrations/saved-secondhand-grey-v1.webp"
                  width={128}
                  height={128}
                  alt=""
                  className="opacity-60"
                />
                <p className="text-[17px] font-semibold leading-6">
                  {copy.emptyNear.replace("{cat}", name).replace("{area}", suburb)}
                </p>
                <Link
                  href={market}
                  className="inline-flex min-h-[52px] items-center rounded-[20px] bg-brand-500 px-6 font-semibold text-white hover:bg-brand-600 active:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
                >
                  {copy.seeAll}
                </Link>
              </div>
            }
          />
        </div>
      </section>
      <MarketCategoryLinks locale={locale} excludePath={category.path} />
    </>
  );
}
