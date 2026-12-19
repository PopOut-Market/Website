"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { getAdminAuthBrowserClient } from "@/lib/supabase/admin-auth-browser-client";
import { formatAudCents, formatDateTime } from "@/lib/supabase/admin-rpc";
import {
  housingApi,
  housingTitle,
  moderationHref,
  type Evidence,
  type Snapshot,
  type Listing,
} from "@/lib/supabase/admin-housing";

export function DomainSwitch({
  housing,
  onChange,
}: {
  housing: boolean;
  onChange: (housing: boolean) => void;
}) {
  return (
    <div className="flex gap-1" aria-label="Listing type">
      {["Secondhand", "Rooms"].map((label, index) => (
        <button
          key={label}
          type="button"
          aria-pressed={housing === Boolean(index)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${housing === Boolean(index) ? "bg-pop-selected text-white" : "bg-slate-100 text-slate-600"}`}
          onClick={() => onChange(Boolean(index))}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function HousingPhotos({ paths }: { paths: string[] }) {
  const [photos, setPhotos] = useState<(string | null)[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function sign() {
      if (!paths.length) return;
      try {
        const { data, error } = await getAdminAuthBrowserClient()
          .storage.from("housing_upload_images")
          .createSignedUrls(paths, 60);
        if (error || data?.some((item) => item.error || !item.signedUrl))
          throw new Error("Photo unavailable");
        if (active) {
          setPhotos((data ?? []).map((p) => p.signedUrl || null));
          setError("");
        }
      } catch {
        if (active) {
          setPhotos([]);
          setError("Listing photos could not be loaded.");
        }
      }
    }
    setPhotos([]);
    setError("");
    void sign();
    const timer = setInterval(sign, 50000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [paths]);
  if (!paths.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {error ||
        paths.map((path, i) =>
          photos[i] ? (
            <a href={photos[i]!} key={path} target="_blank" rel="noreferrer">
              <Image
                unoptimized
                width={128}
                height={96}
                src={photos[i]!}
                alt={`Listing photo ${i + 1}`}
                className="h-24 w-32 rounded-md object-cover"
              />
            </a>
          ) : (
            <span key={path}>{photos.length ? "Photo unavailable" : "Loading photo…"}</span>
          ),
        )}
    </div>
  );
}
export function HousingEvidence({ value }: { value: Evidence }) {
  return (
    <div className="space-y-3 text-sm text-slate-700">
      <p className="font-semibold">{housingTitle(value)}</p>
      <p className="whitespace-pre-wrap">{value.description || "No description supplied."}</p>
      <ul className="space-y-1">
        {value.room_prices.map((room, i) => (
          <li key={room.id ?? i} className="rounded-lg bg-slate-50 px-3 py-2">
            <strong>{room.label || `Room ${i + 1}`}</strong>
            <div>
              {(
                [
                  ["Weekly rent", room.rent_cents],
                  ["Bond", room.bond_cents],
                  ["Couple weekly rent", room.couple_rent_cents],
                  ["Couple bond", room.couple_bond_cents],
                ] as const
              )
                .filter(([, v]) => v != null)
                .map(([label, v]) => label + " " + formatAudCents(v!))
                .concat(
                  room.basis ? ["per " + room.basis] : [],
                  room.bills_included == null
                    ? []
                    : [room.bills_included ? "Bills included" : "Bills extra"],
                )
                .join(" · ")}
            </div>
          </li>
        ))}
      </ul>
      <HousingPhotos paths={value.photo_paths} />
    </div>
  );
}
export function ReportEvidence({
  snapshot,
  current,
}: {
  snapshot: Snapshot | null;
  current: Listing | null;
}) {
  return (
    <div className="space-y-4">
      {snapshot ? (
        <section>
          <h3 className="font-semibold">What the reporter saw</h3>
          <HousingEvidence value={snapshot} />
        </section>
      ) : (
        <p>No snapshot is available for this report.</p>
      )}
      {snapshot?.edited_since_report && (
        <p className="rounded-lg bg-amber-100 p-3 font-medium text-amber-900">
          Edited since this report
        </p>
      )}
      {!current ? (
        <p>This listing is gone.</p>
      ) : (
        (!snapshot || snapshot.edited_since_report) && (
          <section>
            <h3 className="font-semibold">Current listing</h3>
            <HousingEvidence value={current} />
          </section>
        )
      )}
    </div>
  );
}
export function HousingReport({ id, reportId }: { id: string; reportId: string }) {
  const [data, setData] = useState<[Snapshot | null, Listing | null] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const api = housingApi(getAdminAuthBrowserClient());
        const pair = await Promise.all([api.snapshot(reportId), api.listing(id)]);
        if (active) setData(pair);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Could not load report.");
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id, reportId]);
  return (
    <div className="space-y-4">
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        "Loading report…"
      ) : (
        <ReportEvidence snapshot={data[0]} current={data[1]} />
      )}
      <a className="block text-sm font-medium text-sky-700 underline" href={moderationHref(id)}>
        Open in Listing moderation
      </a>
    </div>
  );
}
export function listingTimes(listing: Listing) {
  return [
    listing.created_at && "Created " + formatDateTime(listing.created_at),
    listing.edited_at && "Edited " + formatDateTime(listing.edited_at),
  ]
    .filter(Boolean)
    .join(" · ");
}
