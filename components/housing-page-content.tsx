"use client";

import { CityAreaPicker } from "@/components/city-area-picker";
import { HousingFeed } from "@/components/housing-feed";
import { useSiteShell } from "@/components/site-chrome-context";
import { housingCardCopy } from "@/lib/housing-card-copy";
import type { HousingFeedPage } from "@/lib/housing-feed";
import { feedSuburbName } from "@/lib/suburb-display";
import { useCityArea } from "@/lib/use-city-area";

export function HousingPageContent({ initial }: { initial?: HousingFeedPage }) {
  const { t, locale, localizePath } = useSiteShell();
  const copy = housingCardCopy[locale];
  const area = useCityArea();
  // The server's page is Melbourne's centre; anywhere else the browser fetches its own.
  const isServerArea =
    area.cityId === "melbourne" && area.selected.id === area.city.defaultSuburb.id;

  return (
    <section className="flex min-h-0 flex-1 flex-col browse-feed bg-surface-raised pt-12 pb-12 mobile:pt-6">
      <div className="site-container flex min-h-0 flex-1 flex-col">
        <CityAreaPicker area={area} kind="housing" />
        <div className="mt-8 mobile:mt-6">
          <HousingFeed
            key={`${area.cityId}-${area.selected.id}`}
            suburbId={area.selected.id}
            stateCode={area.city.stateCode}
            timeZone={area.city.timeZone}
            areaLabel={feedSuburbName(area.city, area.selected)}
            initial={isServerArea ? initial : undefined}
            locale={locale}
            t={t}
            copy={copy}
            listingHref={(id) => localizePath(`/housing/${encodeURIComponent(id)}`)}
          />
        </div>
      </div>
    </section>
  );
}
