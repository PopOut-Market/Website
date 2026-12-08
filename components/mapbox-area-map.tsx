"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef, useState } from "react";
import type { Map as GLMap, GeoJSONSource } from "mapbox-gl";
import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from "@/lib/supabase/browser-client";
import { fetchSuburbBoundary, type SuburbBoundary } from "@/lib/supabase/fetch-suburb-boundary";
import { APP_PIN_HTML, APP_PIN_ANCHOR } from "./meetup-pin";
import "./mapbox-controls.css";
import { useSiteShell } from "./site-chrome-context";
import { mapControlsCopy } from "@/lib/browse-feed-copy";

const empty: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };
const sourceId = "selected-suburb";

function boundsOf(geometry: SuburbBoundary): [number, number, number, number] | null {
  const rings = geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();
  let west = Infinity,
    south = Infinity,
    east = -Infinity,
    north = -Infinity;
  for (const ring of rings)
    for (const [lng, lat] of ring) {
      west = Math.min(west, lng);
      east = Math.max(east, lng);
      south = Math.min(south, lat);
      north = Math.max(north, lat);
    }
  return Number.isFinite(west) ? [west, south, east, north] : null;
}

export default function MapboxAreaMap({
  token,
  suburbId,
  center,
  marker,
  title,
  expanded,
  onFailure,
  onPickPoint,
}: {
  token: string;
  suburbId: number;
  center?: [number, number] | null;
  marker?: [number, number] | null;
  title: string;
  expanded: boolean;
  onFailure: (failed: true) => void;
  onPickPoint?: (lat: number, lng: number) => void;
}) {
  const { locale } = useSiteShell();
  const controls = mapControlsCopy[locale];
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<GLMap | null>(null);
  const [feature, setFeature] = useState<{ id: number; geometry: SuburbBoundary } | null>(null);
  const [lat, lng] = marker ?? center ?? [-37.8136, 144.9631];
  const hasPin = !!marker;
  const boundaryId = hasPin ? 0 : suburbId;
  const zoom = hasPin ? 16 : 13;
  const initialLocale = useRef({
    "Map.Title": title,
    "LogoControl.Title": controls.mapboxHome,
    "AttributionControl.ToggleAttribution": controls.attribution,
  });
  const initialView = useRef({ center: [lng, lat] as [number, number], zoom });

  useEffect(() => {
    let disposed = false;
    let instance: GLMap | undefined;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const fail = () => {
      if (!disposed) onFailure(true);
    };
    async function initialize() {
      const { Map, AttributionControl } = await import("mapbox-gl");
      if (disposed || !container.current) return;
      instance = new Map({
        container: container.current,
        accessToken: token,
        style: "mapbox://styles/mapbox/light-v11",
        ...initialView.current,
        logoPosition: "bottom-right",
        attributionControl: false,
        locale: initialLocale.current,
      });
      instance.addControl(new AttributionControl({ compact: false }), "bottom-right");
      instance.on("error", fail);
      instance.on("webglcontextlost", fail);
      timeout = setTimeout(fail, 20000);
      instance.once("load", () => {
        clearTimeout(timeout);
        if (!instance || disposed) return;
        instance.addSource(sourceId, { type: "geojson", data: empty });
        // Keep place and street labels above the selected boundary.
        const firstLabel = instance.getStyle().layers?.find((layer) => layer.type === "symbol")?.id;
        instance.addLayer(
          {
            id: "suburb-fill",
            type: "fill",
            source: sourceId,
            paint: { "fill-color": "#FFDCB3" },
          },
          firstLabel,
        );
        instance.addLayer(
          {
            id: "suburb-outline",
            type: "line",
            source: sourceId,
            paint: { "line-color": "#FF8C00", "line-width": 2 },
          },
          firstLabel,
        );
        setMap(instance);
      });
    }
    void initialize().catch(fail);
    return () => {
      disposed = true;
      clearTimeout(timeout);
      instance?.remove();
    };
  }, [token, onFailure]);

  useEffect(() => {
    let live = true;
    if (boundaryId > 0 && isSupabaseBrowserConfigured()) {
      void fetchSuburbBoundary(getSupabaseBrowserClient(), boundaryId)
        .then((geometry) => {
          if (live && geometry) setFeature({ id: boundaryId, geometry });
        })
        .catch(() => {
          /* The centroid still locates the selected area. */
        });
    }
    return () => {
      live = false;
    };
  }, [boundaryId]);

  useEffect(() => {
    if (!map) return;
    const geometry = feature?.id === boundaryId ? feature.geometry : null;
    map
      .getSource<GeoJSONSource>(sourceId)
      ?.setData(geometry ? { type: "Feature", geometry, properties: {} } : empty);
    const bounds = geometry && boundsOf(geometry);
    const frame = () => {
      map.resize();
      if (bounds) map.fitBounds(bounds, { padding: expanded ? 28 : 12, duration: 0 });
      else map.jumpTo({ center: [lng, lat], zoom });
    };
    frame();
    const resize = new ResizeObserver(frame);
    resize.observe(map.getContainer());
    return () => resize.disconnect();
  }, [map, feature, boundaryId, lng, lat, zoom, expanded]);

  useEffect(() => {
    if (!map || !hasPin) return;
    let disposed = false;
    let pin: import("mapbox-gl").Marker | undefined;
    void import("mapbox-gl").then(({ Marker }) => {
      if (disposed) return;
      const element = document.createElement("div");
      element.innerHTML = APP_PIN_HTML;
      element.setAttribute("aria-hidden", "true");
      pin = new Marker({
        element,
        anchor: "top-left",
        offset: [-APP_PIN_ANCHOR[0], -APP_PIN_ANCHOR[1]],
      })
        .setLngLat([lng, lat])
        .addTo(map);
    });
    return () => {
      disposed = true;
      pin?.remove();
    };
  }, [map, hasPin, lat, lng]);

  useEffect(() => {
    if (!map) return;
    const handlers = [
      map.dragPan,
      map.dragRotate,
      map.scrollZoom,
      map.boxZoom,
      map.keyboard,
      map.doubleClickZoom,
      map.touchZoomRotate,
    ];
    for (const handler of handlers) {
      if (expanded) handler.enable();
      else handler.disable();
    }
    map.getCanvas().tabIndex = expanded ? 0 : -1;
    map.getCanvas().setAttribute("aria-label", title);
  }, [map, expanded, title]);

  useEffect(() => {
    if (!map || !onPickPoint) return;
    const pick = (event: { lngLat: { lat: number; lng: number } }) =>
      onPickPoint(event.lngLat.lat, event.lngLat.lng);
    map.on("click", pick);
    return () => {
      map.off("click", pick);
    };
  }, [map, onPickPoint]);

  return (
    <div ref={container} className="browse-mapbox h-full w-full" aria-label={title} role="region" />
  );
}
