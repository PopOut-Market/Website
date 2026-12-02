"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { marketCity, type MarketCity, type MarketCityId } from "@/lib/market-cities";
import { useMarketCity } from "@/lib/market-city-store";
import { SUBURB_COORDS } from "@/lib/market-map";
import { marketSuburbDbId } from "@/lib/market-suburb-ids";
import { DEFAULT_MARKET_SUBURB, MARKET_SUBURBS, type MarketSuburb } from "@/lib/site-suburbs";
import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from "@/lib/supabase/browser-client";
import {
  fetchCitySuburbs,
  matchSuburbByName,
  type ActiveSuburb,
} from "@/lib/supabase/fetch-active-suburbs";

/**
 * The city and area a browsing page is showing: /market and /housing share it, so
 * the reader's city and each city's chosen area follow them from one to the other.
 * The city comes from the heading's switch (market-city-store); the area from the
 * picker, remembered per city in localStorage, or a `?area=` link.
 */

/** Each city's chosen area, as { [city]: suburb }, so switching back restores it. */
const PICKS_STORAGE_KEY = "popout-market-suburb-v3";
/** The single-city key it replaces: a Melbourne suburb name. */
const LEGACY_STORAGE_KEY = "popout-market-suburb-v2";

type Picks = Partial<Record<MarketCityId, ActiveSuburb>>;

/** Seed an ActiveSuburb from the frozen picker set — instant render + offline fallback. */
function seedSuburb(name: MarketSuburb): ActiveSuburb {
  return { id: marketSuburbDbId(name) ?? 0, name, center: SUBURB_COORDS[name] };
}

const MELBOURNE_SEED: ActiveSuburb[] = MARKET_SUBURBS.map(seedSuburb);

function cityDefault(city: MarketCity): ActiveSuburb {
  return city.id === "melbourne"
    ? seedSuburb(DEFAULT_MARKET_SUBURB)
    : {
        id: city.defaultSuburb.id,
        name: city.defaultSuburb.name,
        center: city.defaultSuburb.center,
      };
}

function isSuburb(value: unknown): value is ActiveSuburb {
  const v = value as ActiveSuburb | null;
  return Boolean(v && typeof v.id === "number" && v.id > 0 && typeof v.name === "string");
}

function readPicks(): Picks {
  const picks: Picks = {};
  try {
    const stored = JSON.parse(window.localStorage.getItem(PICKS_STORAGE_KEY) ?? "{}") as Record<
      string,
      unknown
    >;
    for (const [city, suburb] of Object.entries(stored)) {
      if (isSuburb(suburb)) picks[city as MarketCityId] = suburb;
    }
    if (!picks.melbourne) {
      const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      const match = legacy ? matchSuburbByName(MELBOURNE_SEED, legacy) : null;
      if (match) picks.melbourne = match;
    }
  } catch {
    /* private mode or a malformed value: start fresh */
  }
  return picks;
}

function writePicks(picks: Picks) {
  try {
    window.localStorage.setItem(PICKS_STORAGE_KEY, JSON.stringify(picks));
  } catch {
    /* ignore quota / private mode */
  }
}

export type CityArea = ReturnType<typeof useCityArea>;

export function useCityArea() {
  const searchParams = useSearchParams();
  const cityId = useMarketCity();
  const city = marketCity(cityId);

  const [lists, setLists] = useState<Partial<Record<MarketCityId, ActiveSuburb[]>>>({
    melbourne: MELBOURNE_SEED,
  });
  const [picks, setPicks] = useState<Picks>({});
  /** A `?area=` link is honoured once, for the city it opened. */
  const areaParam = useRef(searchParams.get("area"));

  // Stored picks are read after mount, so a server render and the first client
  // render agree. Declared first: the effects below build on what it restores.
  useEffect(() => {
    const stored = readPicks();
    setPicks((current) => ({ ...stored, ...current }));
  }, []);

  const pick = useCallback((forCity: MarketCityId, suburb: ActiveSuburb) => {
    setPicks((current) => {
      const next = { ...current, [forCity]: suburb };
      writePicks(next);
      return next;
    });
  }, []);

  // A Melbourne `?area=` link resolves against the seed set at once, so the feed
  // starts on the right suburb before the full list arrives.
  useEffect(() => {
    if (cityId !== "melbourne" || !areaParam.current) return;
    const match = matchSuburbByName(MELBOURNE_SEED, areaParam.current);
    if (match) {
      pick("melbourne", match);
      areaParam.current = null;
    }
  }, [cityId, pick]);

  // Load the city's suburbs once, then settle its area: a pending `?area=` link,
  // else the stored pick if the suburb is still live, else the city's centre.
  useEffect(() => {
    if (!isSupabaseBrowserConfigured() || (lists[cityId] && lists[cityId] !== MELBOURNE_SEED))
      return;
    let cancelled = false;
    fetchCitySuburbs(getSupabaseBrowserClient(), cityId)
      .then((list) => {
        if (cancelled || list.length === 0) return;
        setLists((current) => ({ ...current, [cityId]: list }));
        const wanted = areaParam.current ? matchSuburbByName(list, areaParam.current) : null;
        areaParam.current = null;
        setPicks((current) => {
          const stored = current[cityId];
          const live = stored && list.find((s) => s.id === stored.id);
          const settled =
            wanted ?? live ?? list.find((s) => s.id === city.defaultSuburb.id) ?? cityDefault(city);
          if (stored && settled.id === stored.id && settled.center) return current;
          const next = { ...current, [cityId]: settled };
          writePicks(next);
          return next;
        });
      })
      .catch(() => {
        /* keep the seed set */
      });
    return () => {
      cancelled = true;
    };
  }, [cityId, city, lists]);

  const choose = useCallback((suburb: ActiveSuburb) => pick(cityId, suburb), [pick, cityId]);

  return {
    cityId,
    city,
    selected: picks[cityId] ?? cityDefault(city),
    suburbs: lists[cityId] ?? [cityDefault(city)],
    choose,
  };
}
