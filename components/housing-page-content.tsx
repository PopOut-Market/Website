"use client";

import { useEffect, useState } from "react";
import { CityAreaPicker } from "@/components/city-area-picker";
import { HousingFeed } from "@/components/housing-feed";
import { useSiteShell } from "@/components/site-chrome-context";
import { housingCardCopy } from "@/lib/housing-card-copy";
import type { HousingFeedPage } from "@/lib/housing-feed";
import type { HousingKind } from "@/lib/housing-rent";
import { cityAreaLabel } from "@/lib/market-cities";
import { INNER_MAX, SHELL_X } from "@/lib/site-config";
import { suburbDisplayLabel } from "@/lib/suburb-display";
import { useCityArea } from "@/lib/use-city-area";

/** The share/rent choice, remembered like the app's mode. */
const MODE_STORAGE_KEY = "popout-housing-mode";

/**
 * The rent listings page below its heading: the area (shared with /market), the
 * app's two modes, Share (one or more rooms) and Rent (an entire place), and the
 * listings for that area and mode.
 */
export function HousingPageContent({ initial }: { initial?: HousingFeedPage }) {
  const { t, locale, localizePath } = useSiteShell();
  const copy = housingCardCopy[locale];
  const area = useCityArea();
  const [mode, setMode] = useState<HousingKind>("rooms");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(MODE_STORAGE_KEY);
      if (stored === "rooms" || stored === "entire") setMode(stored);
    } catch {
      /* private mode */
    }
  }, []);

  const choose = (next: HousingKind) => {
    setMode(next);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  };

  const modes: { id: HousingKind; label: string; hint: string }[] = [
    { id: "rooms", label: copy.modeShare, hint: copy.modeShareSubtitle },
    { id: "entire", label: copy.modeRent, hint: copy.modeRentSubtitle },
  ];
  // The server's page is Melbourne's centre; anywhere else the browser fetches its own.
  const isServerArea =
    area.cityId === "melbourne" && area.selected.id === area.city.defaultSuburb.id;

  return (
    <section className={`${SHELL_X} flex min-h-0 flex-1 flex-col bg-surface-base`}>
      <div className={`${INNER_MAX} flex min-h-0 flex-1 flex-col`}>
        <CityAreaPicker area={area} />
        <div
          role="group"
          aria-label={`${copy.modeShare} / ${copy.modeRent}`}
          className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-[#f3f3f3] p-1 sm:max-w-md"
        >
          {modes.map((option) => {
            const on = option.id === mode;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={on}
                onClick={() => choose(option.id)}
                className={`rounded-xl px-4 py-2.5 text-left transition-colors ${
                  on ? "bg-white shadow-card" : "hover:bg-black/5"
                }`}
              >
                <span
                  className={`block text-base font-semibold ${on ? "text-black" : "text-black/60"}`}
                >
                  {option.label}
                </span>
                <span className="block text-xs text-black/50">{option.hint}</span>
              </button>
            );
          })}
        </div>
        <HousingFeed
          key={`${area.cityId}-${area.selected.id}-${mode}`}
          suburbId={area.selected.id}
          stateCode={area.city.stateCode}
          timeZone={area.city.timeZone}
          areaLabel={cityAreaLabel(area.city, area.selected, suburbDisplayLabel)}
          mode={mode}
          initial={isServerArea ? initial : undefined}
          locale={locale}
          t={t}
          copy={copy}
          listingHref={(id) => localizePath(`/housing/${encodeURIComponent(id)}`)}
        />
      </div>
    </section>
  );
}
