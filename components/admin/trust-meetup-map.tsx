"use client";
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";
import { useEffect, useRef } from "react";

export type MeetupPoint = {
  position: [number, number];
  label: string;
  color: string;
  meeting?: boolean;
  accuracy?: number | null;
};

export function MeetupMap({ points }: { points: MeetupPoint[] }) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | undefined;
    let observer: ResizeObserver | undefined;
    async function draw() {
      const L = (await import("leaflet")).default;
      if (cancelled || !container.current || !points.length) return;
      const view = L.map(container.current, { scrollWheelZoom: false, zoomSnap: 0.25 }).setView(
        points[0].position,
        16,
      );
      map = view;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(view);
      view.getPane("tilePane")!.style.filter = "grayscale(1) brightness(1.05)";
      view.createPane("checkIns").style.zIndex = "610";
      const bounds = L.latLngBounds([]);
      for (const point of points) {
        const { position, color } = point;
        bounds.extend(position);
        if (point.accuracy != null && point.accuracy > 0) {
          const circle = L.circle(position, {
            color,
            weight: 1,
            pane: "checkIns",
            radius: point.accuracy,
            fillOpacity: 0.12,
            interactive: false,
          }).addTo(view);
          bounds.extend(circle.getBounds());
        }
        const marker = point.meeting
          ? L.marker(position, {
              alt: "Meeting point",
              icon: L.divIcon({
                className: "",
                iconSize: [20, 20],
                iconAnchor: [10, 22],
                html: '<span class="block size-5 -rotate-45 rounded-full rounded-bl-none border-2 border-white bg-red-600 shadow"></span>',
              }),
            })
          : L.circleMarker(position, {
              color: "#fff",
              weight: 2,
              pane: "checkIns",
              radius: 7,
              fillColor: color,
              fillOpacity: 1,
            });
        marker.addTo(view);
        const label = document.createElement("span");
        label.textContent = point.label;
        marker.bindTooltip(label, {
          permanent: true,
          direction: point.meeting ? "top" : "auto",
          offset: point.meeting ? [0, -20] : [7, 0],
        });
        const coords = document.createElement("span");
        coords.textContent = position.join(", ");
        const tooltip = L.tooltip({ direction: "bottom" }).setLatLng(position).setContent(coords);
        marker.on("mouseover", () => tooltip.addTo(view)).on("mouseout", () => tooltip.remove());
      }
      const fit = () => {
        view.invalidateSize();
        view.fitBounds(bounds, { padding: [25, 36], maxZoom: 18, animate: false });
      };
      fit();
      observer = new ResizeObserver(fit);
      observer.observe(container.current);
    }
    void draw();
    return () => {
      cancelled = true;
      observer?.disconnect();
      map?.remove();
    };
  }, [points]);
  return (
    <figure className="min-w-0 space-y-1">
      {points.length ? (
        <div
          ref={container}
          role="region"
          aria-label="Meetup and check-in locations"
          className="isolate h-72 rounded-lg bg-slate-50"
        />
      ) : (
        <p>Map location unavailable</p>
      )}
      <figcaption className="text-xs text-slate-600">
        Red pin = meeting point · dot = check-in, circle = accuracy
      </figcaption>
    </figure>
  );
}
