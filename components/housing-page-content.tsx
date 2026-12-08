"use client";

import { SlidingPill } from "./sliding-pill";
import { useLayoutEffect, useState } from "react";
import { CityAreaPicker } from "@/components/city-area-picker";
import { HousingFeed } from "@/components/housing-feed";
import { useSiteShell } from "@/components/site-chrome-context";
import { housingCardCopy } from "@/lib/housing-card-copy";
import type { HousingFeedPage } from "@/lib/housing-feed";
import type { HousingKind } from "@/lib/housing-rent";
import { cityAreaLabel } from "@/lib/market-cities";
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

  const [hasChosenMode, setHasChosenMode] = useState(false);

  useLayoutEffect(() => {
    try {
      const stored = window.localStorage.getItem(MODE_STORAGE_KEY);
      if (stored === "rooms" || stored === "entire") setMode(stored);
    } catch {
      /* private mode */
    }
  }, []);

  const choose = (next: HousingKind) => {
    setHasChosenMode(true);
    setMode(next);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  };

  const modes = [
    { id: "rooms", label: t.home.roomNav },
    { id: "entire", label: copy.modeRent },
  ] as const;
  // The server's page is Melbourne's centre; anywhere else the browser fetches its own.
  const isServerArea =
    area.cityId === "melbourne" && area.selected.id === area.city.defaultSuburb.id;

  return (
    <section className="flex min-h-0 flex-1 flex-col browse-feed bg-surface-raised pt-12 pb-12 mobile:pt-6">
      <div className="site-container flex min-h-0 flex-1 flex-col">
        <CityAreaPicker area={area} kind={mode}>
          <div
            role="radiogroup"
            aria-label={`${t.home.roomNav} / ${copy.modeRent}`}
            data-interactive={hasChosenMode || undefined}
            className="housing-mode-switch"
          >
            <SlidingPill
              index={modes.findIndex((option) => option.id === mode)}
              locale={locale}
              animate={hasChosenMode}
            />
            {modes.map((option) => (
              <label key={option.id} data-pill-item>
                <input
                  className="sr-only"
                  type="radio"
                  name="housing-mode"
                  value={option.id}
                  checked={mode === option.id}
                  onChange={() => choose(option.id)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </CityAreaPicker>
        <div className="mt-8 mobile:mt-6">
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
      </div>
    </section>
  );
}
