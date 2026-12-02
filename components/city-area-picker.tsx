"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MarketAreaDialog } from "@/components/market-area-dialog";
import { SuburbBoundaryMap } from "@/components/suburb-boundary-map";
import { useSiteShell } from "@/components/site-chrome-context";
import { CITY_NAMES, cityAreaLabel } from "@/lib/market-cities";
import { showModalQuietly } from "@/lib/show-modal";
import { suburbDisplayLabel } from "@/lib/suburb-display";
import type { ActiveSuburb } from "@/lib/supabase/fetch-active-suburbs";
import type { CityArea } from "@/lib/use-city-area";

/**
 * The area a browsing page is showing (/market, /housing): its name as the button
 * that opens the area picker, a map of it that opens full size, and both sheets.
 */
export function CityAreaPicker({ area }: { area: CityArea }) {
  const { t, locale } = useSiteShell();
  const { city, cityId, selected, suburbs, choose } = area;
  const [areaOpen, setAreaOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const mapDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = mapDialog.current;
    if (!node) return;
    if (mapOpen && !node.open) showModalQuietly(node);
    if (!mapOpen && node.open) node.close();
  }, [mapOpen]);

  const selectedLabel = cityAreaLabel(city, selected, suburbDisplayLabel);
  const rowLabel = useCallback(
    (suburb: ActiveSuburb) =>
      suburb.id === city.defaultSuburb.id ? city.defaultSuburb.name : suburb.name,
    [city],
  );

  return (
    <>
      <div className="w-full shrink-0 pb-6 pt-8">
        {/* The page's <h1> is server-rendered above (the city heading), so that a
            crawler sees a heading describing the page rather than the current
            value of an area picker. This stays a heading, one level down. */}
        <h2 className="text-balance text-xl font-semibold tracking-tight text-black sm:text-2xl">
          <button
            type="button"
            onClick={() => setAreaOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={areaOpen}
            aria-label={`${t.marketAreaPickerAria}: ${selectedLabel}`}
            className="group inline-flex items-center gap-1.5 rounded text-black transition-transform hover:-translate-y-px motion-reduce:transform-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            <span className="underline-offset-4 group-hover:underline">{selectedLabel}</span>
            <svg
              className={`h-[1em] w-[1em] shrink-0 transition-transform ${areaOpen ? "rotate-180" : ""}`}
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden
            >
              <path d="M3 7l7 6 7-6z" />
            </svg>
          </button>
        </h2>
      </div>

      <div className="w-full shrink-0 pb-5">
        <div className="group relative h-28 w-full overflow-hidden rounded-2xl border border-black/5 bg-surface-raised shadow-card transition-colors hover:border-black/25 sm:h-36">
          <SuburbBoundaryMap
            suburbId={selected.id}
            center={selected.center}
            title={t.marketSuburbMapTitle.replace("{suburb}", selectedLabel)}
            className="pointer-events-none absolute inset-0 h-full w-full border-0"
          />
          <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white sm:text-sm">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
            </svg>
            {t.marketSeoIntroNearLabel} {selectedLabel}
          </span>
          <span className="pointer-events-none absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-black/60 shadow-card transition-colors group-hover:text-black">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          </span>
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            aria-label={`${t.marketSeoIntroNearLabel} ${selectedLabel}`}
            className="absolute inset-0 z-[1] rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-700"
          />
        </div>
      </div>

      <MarketAreaDialog
        open={areaOpen}
        onClose={() => setAreaOpen(false)}
        cityName={CITY_NAMES[locale][cityId]}
        suburbs={suburbs}
        selected={selected}
        defaultSuburbId={city.defaultSuburb.id}
        label={rowLabel}
        onChoose={(suburb) => {
          choose(suburb);
          setAreaOpen(false);
        }}
        copy={t}
      />

      {/* A native modal dialog, so the sticky header cannot cover its top. */}
      <dialog
        tabIndex={-1}
        ref={mapDialog}
        aria-label={selectedLabel}
        onClose={() => setMapOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setMapOpen(false);
        }}
        className="m-auto w-[min(768px,calc(100vw-32px))] max-w-none overflow-hidden rounded-3xl bg-white p-0 shadow-card backdrop:bg-black/40"
      >
        <div className="flex items-center justify-between gap-3 border-b border-black/5 px-4 py-3">
          <p className="min-w-0 truncate text-sm font-semibold text-black">{selectedLabel}</p>
          <button
            type="button"
            onClick={() => setMapOpen(false)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-surface-base text-black/55 transition-colors hover:border-brand-500 hover:text-black"
            aria-label={t.marketAreaCloseAria}
          >
            ×
          </button>
        </div>
        {mapOpen && (
          <SuburbBoundaryMap
            suburbId={selected.id}
            center={selected.center}
            interactive
            title={selectedLabel}
            className="h-[min(60vh,calc(100dvh-120px))] w-full border-0"
          />
        )}
      </dialog>
    </>
  );
}
