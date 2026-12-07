"use client";

import { useRef, useState, type ReactNode } from "react";
import { MarketAreaDialog } from "./market-area-dialog";
import { MarketCityHeading } from "./market-city-heading";
import { FeedAreaMap } from "./feed-area-map";
import { marketCity, type MarketCityId } from "@/lib/market-cities";
import { feedSuburbName } from "@/lib/suburb-display";
import type { ActiveSuburb } from "@/lib/supabase/fetch-active-suburbs";
import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from "@/lib/supabase/browser-client";
import { loadCitySuburbs, type CityArea } from "@/lib/use-city-area";
import "./browse-feed.css";

type Draft = { cityId: MarketCityId; suburb: ActiveSuburb };

export function CityAreaPicker({
  area,
  kind,
  children,
  categoryHeading,
}: {
  area: CityArea;
  kind: "market" | "rooms" | "entire";
  children?: ReactNode;
  categoryHeading?: string;
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [mapHost, setMapHost] = useState<HTMLDivElement | null>(null);
  const tap = useRef(0);
  const label = feedSuburbName(area.city, area.selected);
  const switchDraftCity = (cityId: MarketCityId) => {
    const next = { cityId, suburb: area.selectedFor(cityId) };
    setDraft(next);
    void loadCitySuburbs(cityId)
      .then((list) => {
        setDraft((current) =>
          current === next ? { cityId, suburb: area.selectedFor(cityId, list) } : current,
        );
      })
      .catch(() => {
        // Keep the city's offline default until its suburb list is available.
      });
  };
  const chooseOnMap = async (lat: number, lng: number) => {
    if (!draft || !isSupabaseBrowserConfigured()) return;
    const request = ++tap.current;
    try {
      const [point, suburbs] = await Promise.all([
        getSupabaseBrowserClient()
          .rpc("geofence_suburb", { p_lat: lat, p_lng: lng })
          .maybeSingle<{ id: number }>(),
        loadCitySuburbs(draft.cityId),
      ]);
      const suburb = suburbs.find((s) => s.id === Number(point.data?.id));
      if (suburb && request === tap.current) {
        setDraft((current) => (current === draft ? { ...current, suburb } : current));
      }
    } catch {
      // The list remains available when point lookup is offline.
    }
  };

  const heading = (
    <MarketCityHeading
      kind={kind}
      area={label}
      categoryHeading={categoryHeading}
      open={!!draft}
      onOpen={() => setDraft({ cityId: area.cityId, suburb: area.selected })}
    />
  );

  return (
    <>
      {children ? (
        <div className="housing-heading-row">
          {heading}
          {children}
        </div>
      ) : (
        heading
      )}
      <FeedAreaMap
        suburb={draft?.suburb ?? area.selected}
        label={label}
        pickerLabel={draft ? feedSuburbName(marketCity(draft.cityId), draft.suburb) : undefined}
        pickerHost={mapHost}
        onPickPoint={draft ? chooseOnMap : undefined}
      />
      {draft && (
        <MarketAreaDialog
          cityId={draft.cityId}
          selected={draft.suburb}
          initialSuburbs={draft.cityId === area.cityId ? area.suburbs : undefined}
          onCity={switchDraftCity}
          onSelect={(suburb) => setDraft({ ...draft, suburb })}
          onClose={() => setDraft(null)}
          onConfirm={() => {
            area.choose(draft.cityId, draft.suburb);
            setDraft(null);
          }}
          mapRef={setMapHost}
        />
      )}
    </>
  );
}
