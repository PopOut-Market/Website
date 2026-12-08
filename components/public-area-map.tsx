"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { mapControlsCopy } from "@/lib/browse-feed-copy";
import { useSiteShell } from "./site-chrome-context";

const MapboxAreaMap = dynamic(() => import("./mapbox-area-map"), { ssr: false });
const LeafletAreaMap = dynamic(
  () => import("./suburb-boundary-map").then((module) => module.SuburbBoundaryMap),
  { ssr: false },
);
const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN?.trim();

export function PublicAreaMap({
  suburbId,
  center,
  marker,
  expanded = false,
  title,
  onPickPoint,
  showZoomControl,
  variant,
}: {
  suburbId: number;
  center?: [number, number] | null;
  marker?: [number, number] | null;
  expanded?: boolean;
  title: string;
  onPickPoint?: (lat: number, lng: number) => void;
  showZoomControl?: boolean;
  variant?: "app";
}) {
  const { locale } = useSiteShell();
  const [failed, setFailed] = useState(false);
  if (token && !failed) {
    return (
      <MapboxAreaMap
        token={token}
        suburbId={suburbId}
        center={center}
        marker={marker}
        title={title}
        expanded={expanded}
        onPickPoint={onPickPoint}
        onFailure={setFailed}
      />
    );
  }
  return (
    <LeafletAreaMap
      suburbId={suburbId}
      center={center}
      marker={marker}
      variant={variant}
      title={title}
      interactive={expanded}
      onPickPoint={onPickPoint}
      showZoomControl={showZoomControl}
      zoomLabels={mapControlsCopy[locale]}
      className="h-full w-full"
    />
  );
}
