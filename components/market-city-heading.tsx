"use client";

import { useEffect, useRef, useState } from "react";
import {
  CITY_HEADING_TEMPLATE,
  CITY_NAMES,
  CITY_PICKER_LABEL,
  MARKET_CITIES,
} from "@/lib/market-cities";
import { setMarketCity, useMarketCity } from "@/lib/market-city-store";
import type { Locale } from "@/lib/site-i18n";

/**
 * The /market heading with the city as a switch: "澳洲[墨尔本 ⌄]二手市集". The server
 * renders Melbourne, so the prerendered heading reads as it always has; choosing
 * another city re-scopes the area picker and the feed below (market-city-store).
 *
 * `heading` and `intro` are the page's SEO copy. Where the heading names Melbourne
 * it is split there; otherwise the locale's template supplies the city's place.
 * The intro names the chosen city wherever it named Melbourne.
 */
export function MarketCityHeading({
  locale,
  heading,
  intro,
}: {
  locale: Locale;
  heading: string;
  intro: string;
}) {
  const names = CITY_NAMES[locale];
  const city = useMarketCity();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);

  const at = heading.indexOf(names.melbourne);
  const [before, after] =
    at >= 0
      ? [heading.slice(0, at), heading.slice(at + names.melbourne.length)]
      : (CITY_HEADING_TEMPLATE[locale].split("{city}") as [string, string]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === "Escape"
          : !root.current?.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <>
      <h1 className="text-balance text-2xl font-bold tracking-tight text-black sm:text-3xl">
        {before}
        <span ref={root} className="relative inline-block">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            title={CITY_PICKER_LABEL[locale]}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex items-baseline gap-1 rounded-lg text-brand-500 transition-colors hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            {names[city]}
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className={`h-[0.7em] w-[0.7em] shrink-0 self-center transition-transform ${open ? "rotate-180" : ""}`}
            >
              <path d="M3 7l7 6 7-6z" />
            </svg>
          </button>
          {open && (
            <ul
              role="listbox"
              aria-label={CITY_PICKER_LABEL[locale]}
              className="absolute left-0 top-full z-20 mt-2 min-w-44 overflow-hidden rounded-2xl border border-black/10 bg-white p-1.5 text-base font-semibold tracking-normal shadow-card"
            >
              {MARKET_CITIES.map((option) => {
                const chosen = option.id === city;
                return (
                  <li key={option.id} role="option" aria-selected={chosen}>
                    <button
                      type="button"
                      onClick={() => {
                        setMarketCity(option.id);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-6 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        chosen ? "bg-brand-tint text-black" : "text-black hover:bg-black/5"
                      }`}
                    >
                      {names[option.id]}
                      {chosen && (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 20 20"
                          className="h-4 w-4 text-brand-700"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m4.5 10.5 3.5 3.5 7.5-8" />
                        </svg>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </span>
        {after}
      </h1>
      <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-black/60">
        {intro.replaceAll(names.melbourne, names[city])}
      </p>
    </>
  );
}
