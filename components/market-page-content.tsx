"use client";

import { CityAreaPicker } from "@/components/city-area-picker";
import { MarketFeed } from "@/components/market-feed";
import { useSiteShell } from "@/components/site-chrome-context";
import type { MarketProduct } from "@/lib/market-product";
import { INNER_MAX, SHELL_X } from "@/lib/site-config";
import { useCityArea } from "@/lib/use-city-area";

export function MarketPageContent({ initialItems }: { initialItems?: MarketProduct[] }) {
  const { t, locale } = useSiteShell();
  const area = useCityArea();

  return (
    <section
      className={`${SHELL_X} flex min-h-0 flex-1 flex-col browse-feed bg-surface-raised pt-10 mobile:pt-6`}
    >
      <div className={`${INNER_MAX} flex min-h-0 flex-1 flex-col`}>
        <CityAreaPicker area={area} kind="market" />
        <MarketFeed
          suburbId={area.selected.id}
          suburbName={area.selected.name}
          stateCode={area.city.stateCode}
          locale={locale}
          t={t}
          initialItems={initialItems}
        />
      </div>
    </section>
  );
}
