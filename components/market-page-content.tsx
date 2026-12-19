"use client";

import { CityAreaPicker } from "@/components/city-area-picker";
import { MarketFeed } from "@/components/market-feed";
import { useSiteShell } from "@/components/site-chrome-context";
import type { MarketProduct } from "@/lib/market-product";
import { useCityArea } from "@/lib/use-city-area";

export function MarketPageContent({ initialItems }: { initialItems?: MarketProduct[] }) {
  const { t, locale } = useSiteShell();
  const area = useCityArea();

  return (
    <section className="flex min-h-0 flex-1 flex-col browse-feed bg-surface-raised pt-12 mobile:pt-6">
      <div className="site-container flex min-h-0 flex-1 flex-col">
        <CityAreaPicker area={area} kind="market" />
        <MarketFeed
          key={`${locale}-${area.cityId}-${area.selected.id}`}
          suburbId={area.selected.id}
          suburbName={area.selected.name}
          stateCode={area.city.stateCode}
          locale={locale}
          t={t}
          initialItems={
            area.cityId === "melbourne" && area.selected.id === area.city.defaultSuburb.id
              ? initialItems
              : undefined
          }
        />
      </div>
    </section>
  );
}
