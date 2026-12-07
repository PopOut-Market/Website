"use client";

import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { mapControlsCopy } from "@/lib/browse-feed-copy";
import { useSiteShell } from "./site-chrome-context";
import { showModalQuietly } from "@/lib/show-modal";
import type { ActiveSuburb } from "@/lib/supabase/fetch-active-suburbs";

const MapboxAreaMap = dynamic(() => import("./mapbox-area-map"), { ssr: false });
const LeafletAreaMap = dynamic(
  () => import("./suburb-boundary-map").then((module) => module.SuburbBoundaryMap),
  { ssr: false },
);
const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN?.trim();

export function FeedAreaMap({
  suburb,
  label,
  pickerLabel,
  pickerHost,
  onPickPoint,
}: {
  suburb: ActiveSuburb;
  label: string;
  pickerLabel?: string;
  pickerHost: HTMLDivElement | null;
  onPickPoint?: (lat: number, lng: number) => void;
}) {
  const { t, locale } = useSiteShell();
  const inline = useRef<HTMLDivElement>(null);
  const enlarged = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const title = t.marketSuburbMapTitle.replace("{suburb}", label);
  const areaChip = (
    <span
      className="browse-map-chip pointer-events-none absolute z-[1] flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-xs font-semibold text-white sm:text-sm"
      title={`${t.marketSeoIntroNearLabel} ${label}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="currentColor">
        <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 10a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" />
      </svg>
      <span className="max-w-[calc(100%-2.5rem)] shrink-0">{t.marketSeoIntroNearLabel}</span>
      <span className="min-w-[1em] truncate">{label}</span>
    </span>
  );

  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const target = inline.current;
    if (!target) return;
    const activate = () => setVisible(true);
    if (!("IntersectionObserver" in window)) {
      activate();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        activate();
      }
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (host || (!pickerHost && !visible)) return;
    const node = document.createElement("div");
    node.className = "relative h-full w-full";
    setHost(node);
  }, [host, pickerHost, visible]);

  // Move the portal's host. React keeps the same map and WebGL context alive.
  useLayoutEffect(() => {
    const modal = dialog.current;
    if (modal && expanded && !modal.open) showModalQuietly(modal);
    if (modal && !expanded && modal.open) modal.close();
    const target = pickerHost ?? (expanded ? enlarged.current : inline.current);
    if (host && target) target.appendChild(host);
    else host?.remove();
  }, [host, expanded, pickerHost]);

  return (
    <>
      <div className="browse-map-preview browse-map-frame mt-6 h-28 mobile:mt-4 bg-black/5 sm:h-36">
        <div ref={inline} className="absolute inset-0" />
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-haspopup="dialog"
          aria-label={title}
          className="group absolute inset-0 z-[1] cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-brand-700"
        >
          {areaChip}
          <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white text-black/60 shadow-card group-hover:text-black">
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          </span>
        </button>
      </div>
      <dialog
        ref={dialog}
        tabIndex={-1}
        aria-label={title}
        onClose={() => setExpanded(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setExpanded(false);
        }}
        className="m-auto w-[min(768px,calc(100vw-32px))] max-w-none overflow-hidden rounded-[20px] bg-transparent p-0 backdrop:bg-black/40"
      >
        <div className="browse-map-frame h-[min(60vh,calc(100dvh-120px))] w-full">
          <button
            type="button"
            aria-label={mapControlsCopy[locale].closeMap}
            onClick={() => setExpanded(false)}
            className="absolute right-3 top-3 z-[1] grid size-(--site-hit) place-items-center rounded-full bg-white text-black shadow-card focus-visible:outline-2 focus-visible:outline-brand-700"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
          <div ref={enlarged} className="absolute inset-0" />
        </div>
      </dialog>
      {host &&
        createPortal(
          token && !failed ? (
            <MapboxAreaMap
              token={token}
              suburb={suburb}
              title={pickerLabel ? t.marketSuburbMapTitle.replace("{suburb}", pickerLabel) : title}
              expanded={expanded || !!pickerHost}
              onPickPoint={onPickPoint}
              onFailure={setFailed}
            />
          ) : (
            <LeafletAreaMap
              suburbId={suburb.id}
              center={suburb.center}
              interactive={expanded || !!pickerHost}
              onPickPoint={onPickPoint}
              showZoomControl={!expanded}
              zoomLabels={mapControlsCopy[locale]}
              title={pickerLabel ? t.marketSuburbMapTitle.replace("{suburb}", pickerLabel) : title}
              className="h-full w-full"
            />
          ),
          host,
        )}
    </>
  );
}
