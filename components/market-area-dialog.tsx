"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CITY_NAMES,
  CITY_PICKER_LABEL,
  MARKET_CITIES,
  marketCity,
  type MarketCityId,
} from "@/lib/market-cities";
import { areaPickerCopy } from "@/lib/area-picker-copy";
import { haversineMeters } from "@/lib/geo/meetup-point";
import { showModalQuietly } from "@/lib/show-modal";
import { feedSuburbName } from "@/lib/suburb-display";
import type { ActiveSuburb } from "@/lib/supabase/fetch-active-suburbs";
import { loadCitySuburbs } from "@/lib/use-city-area";
import { useSiteShell } from "./site-chrome-context";
import "./market-area-dialog.css";

function fold(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function MarketAreaDialog({
  cityId,
  selected,
  initialSuburbs,
  onCity,
  onSelect,
  onClose,
  onConfirm,
  mapRef,
}: {
  cityId: MarketCityId;
  selected: ActiveSuburb;
  initialSuburbs?: ActiveSuburb[];
  onCity: (city: MarketCityId) => void;
  onSelect: (suburb: ActiveSuburb) => void;
  onClose: () => void;
  onConfirm: () => void;
  mapRef: (host: HTMLDivElement | null) => void;
}) {
  const { locale, t } = useSiteShell();
  const copy = areaPickerCopy[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<{
    city: MarketCityId;
    rows: ActiveSuburb[] | null;
  } | null>(null);
  const [attempt, retry] = useState(0);
  const city = marketCity(cityId);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const trigger = document.activeElement;
    el.dataset.keyboard = String(trigger?.matches(":focus-visible") ?? false);
    showModalQuietly(el);
    if (window.matchMedia("(pointer:fine) and (min-width:601px)").matches) search.current?.focus();
    return () => {
      el.close();
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    let active = true;
    loadCitySuburbs(cityId)
      .then((rows) => {
        if (active) setResponse({ city: cityId, rows });
      })
      .catch(() => {
        if (active) setResponse({ city: cityId, rows: null });
      });
    return () => {
      active = false;
    };
  }, [cityId, attempt]);
  const rows = response?.city === cityId ? (response.rows ?? initialSuburbs) : initialSuburbs;
  const ordered = useMemo(() => {
    const anchor = selected.center ?? city.defaultSuburb.center;
    const term = fold(query);
    return (rows?.length ? rows : [selected])
      .map((s) => ({
        suburb: s,
        name: feedSuburbName(city, s),
        distance:
          s.id === selected.id ? -1 : s.center ? haversineMeters(...anchor, ...s.center) : Infinity,
      }))
      .filter((row) => fold(row.name).includes(term))
      .sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name, locale));
  }, [rows, selected, city, query, locale]);
  useEffect(() => {
    setQuery("");
  }, [cityId, selected.id]);
  useEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [query, selected.id, cityId]);
  return (
    <dialog
      ref={dialog}
      className="area-dialog"
      tabIndex={-1}
      aria-labelledby="area-picker-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDownCapture={(e) => {
        if (e.key === "Tab") e.currentTarget.dataset.keyboard = "true";
      }}
      onPointerDownCapture={(e) => {
        e.currentTarget.dataset.keyboard = "false";
      }}
    >
      <div className="area-layout">
        <div className="area-topbar">
          <h2 id="area-picker-title">{copy.title}</h2>
          <button
            type="button"
            className="area-close"
            onClick={onClose}
            aria-label={t.marketAreaCloseAria}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path className="area-cross" d="m6 6 12 12M18 6 6 18" />
              <path className="area-back" d="m14 5-7 7 7 7" />
            </svg>
          </button>
        </div>
        <div className="area-map browse-map-frame">
          <div ref={mapRef} className="absolute inset-0" />
        </div>
        <div className="area-sheet">
          <div className="area-cities" role="group" aria-label={CITY_PICKER_LABEL[locale]}>
            {MARKET_CITIES.map((c) => (
              <button
                type="button"
                key={c.id}
                aria-pressed={cityId === c.id}
                onClick={() => {
                  if (c.id !== cityId) {
                    setQuery("");
                    onCity(c.id);
                  }
                }}
              >
                {CITY_NAMES[locale][c.id]}
              </button>
            ))}
          </div>
          <label className="area-search">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="10" cy="10" r="6.5" />
              <path d="m15 15 5 5" />
            </svg>
            <input
              ref={search}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.search}
              aria-label={copy.search}
            />
          </label>
          <div className="area-list" ref={list}>
            {response?.city === cityId && !response.rows && (
              <p role="status">
                {copy.error}{" "}
                <button type="button" onClick={() => retry((n) => n + 1)}>
                  {copy.retry}
                </button>
              </p>
            )}
            {!ordered.length && rows && <p role="status">{copy.empty}</p>}
            <ul
              aria-label={copy.title}
              onKeyDown={(event) => {
                if (!(event.target instanceof HTMLButtonElement)) return;
                const row = event.target.closest("li");
                if (!row) return;
                const next = {
                  ArrowDown: row.nextElementSibling,
                  ArrowUp: row.previousElementSibling,
                  Home: event.currentTarget.firstElementChild,
                  End: event.currentTarget.lastElementChild,
                };
                if (!Object.hasOwn(next, event.key)) return;
                event.preventDefault();
                next[event.key as keyof typeof next]?.querySelector("button")?.focus();
              }}
            >
              {ordered.map(({ suburb, name }, index) => (
                <li key={suburb.id}>
                  <button
                    type="button"
                    tabIndex={index === 0 ? 0 : -1}
                    aria-pressed={selected.id === suburb.id}
                    onClick={() => {
                      setQuery("");
                      onSelect(suburb);
                    }}
                  >
                    {name}
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      {selected.id === suburb.id ? (
                        <>
                          <circle cx="12" cy="12" r="12" fill="var(--pop-selected)" />
                          <path
                            transform="translate(3.6 3.6) scale(1.05)"
                            d="M3 8L6.5 11.5L13 4.5"
                            fill="none"
                            stroke="white"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </>
                      ) : (
                        <circle
                          cx="12"
                          cy="12"
                          r="11.25"
                          fill="white"
                          stroke="#C6C6C6"
                          strokeWidth="1.5"
                        />
                      )}
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="area-confirm">
            <p>{copy.caption}</p>
            <button type="button" onClick={onConfirm}>
              {copy.confirm}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
