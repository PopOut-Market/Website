"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_MARKET_CITY, isMarketCityId, type MarketCityId } from "@/lib/market-cities";

/**
 * The city being browsed on /market, shared by the heading (server-rendered, the
 * city switcher) and the picker and feed below it (client-only). A tiny external
 * store rather than context: the two sit in different parts of the page's tree.
 *
 * The server and the first client render say Melbourne, so the prerendered heading
 * is what a crawler sees; the reader's own city takes over after hydration, from
 * `?city=`, else the last one they chose. A `?area=` link without `?city=` comes
 * from a Melbourne suburb page, so it opens Melbourne.
 */

const STORAGE_KEY = "popout-market-city";
const listeners = new Set<() => void>();
let current: MarketCityId | null = null;

export function hasUnknownSavedCity() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored !== null && !isMarketCityId(stored);
}

function initialCity(): MarketCityId {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("city");
    if (isMarketCityId(fromUrl)) return fromUrl;
    if (params.has("area")) return DEFAULT_MARKET_CITY;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isMarketCityId(stored)) return stored;
  } catch {
    /* private mode, no storage */
  }
  return DEFAULT_MARKET_CITY;
}

function getCity(): MarketCityId {
  if (current === null) current = initialCity();
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setMarketCity(id: MarketCityId) {
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* ignore */
  }
  if (current === id) return;
  current = id;
  listeners.forEach((listener) => listener());
}

export function useMarketCity(): MarketCityId {
  return useSyncExternalStore(subscribe, getCity, () => DEFAULT_MARKET_CITY);
}
