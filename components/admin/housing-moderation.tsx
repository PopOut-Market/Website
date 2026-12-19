"use client";
import { useEffect, useRef, useState } from "react";
import { getAdminAuthBrowserClient } from "@/lib/supabase/admin-auth-browser-client";
import { formatDateTime } from "@/lib/supabase/admin-rpc";
import {
  housingApi,
  housingTitle,
  housingReasons,
  housingReasonLabel,
  ownerReasonCopy,
  pageSize,
  uuidPattern,
  type Listing,
  type HousingReason,
  type SearchRow,
  type RestrictedRow,
} from "@/lib/supabase/admin-housing";
import { HousingEvidence, listingTimes } from "./housing-evidence";

const panel = "space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm";
const field = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const button = field + " font-medium disabled:opacity-50";
const api = () => housingApi(getAdminAuthBrowserClient());
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Could not load Housing moderation.";

function HousingDetail({ id, onChanged }: { id: string; onChanged: () => void }) {
  const mounted = useRef(false);
  const [listing, setListing] = useState<Listing | null>();
  const [error, setError] = useState(""),
    [result, setResult] = useState("");
  const [reason, setReason] = useState<HousingReason | "">(""),
    [note, setNote] = useState("");
  const [busy, setBusy] = useState(false),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    mounted.current = true;
    setListing(undefined);
    setError("");
    Promise.resolve()
      .then(() => api().listing(id))
      .then((row) => {
        if (active) setListing(row);
      })
      .catch((e) => {
        if (active) setError(message(e));
      });
    return () => {
      active = false;
      mounted.current = false;
    };
  }, [id, retry]);
  async function decide() {
    if (!listing || busy || (!listing.restriction && !reason)) return;
    setBusy(true);
    setError("");
    setResult("");
    try {
      const client = api();
      // Check the operator is still looking at the current restriction before acting.
      const fresh = await client.listing(id);
      if (!mounted.current) return;
      if (!fresh || fresh.restriction?.restriction_id !== listing.restriction?.restriction_id) {
        setListing(fresh);
        setResult("Listing status changed. Review its current state.");
        onChanged();
        return;
      }
      const decision = listing.restriction
        ? await client.reinstate(id)
        : await client.restrict(id, reason as HousingReason, note);
      setListing(undefined);
      const updated = await client.listing(id);
      setListing(updated);
      setReason("");
      setNote("");
      onChanged();
      setResult(
        decision.changed
          ? listing.restriction
            ? "Listing reinstated."
            : "Listing restricted."
          : "No change to the listing.",
      );
    } catch (e) {
      setError(message(e));
      setListing(undefined);
      onChanged();
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={panel}>
      <h2 className="text-lg font-semibold">Listing detail</h2>
      <p className="break-all text-xs text-slate-500">{id}</p>
      {error ? (
        <div role="alert">
          {error}{" "}
          <button className={button} onClick={() => setRetry((v) => v + 1)}>
            Reload
          </button>
        </div>
      ) : listing === undefined ? (
        <p>Loading listing…</p>
      ) : listing === null ? (
        <p>This listing is gone.</p>
      ) : (
        <>
          <HousingEvidence value={listing} />
          <p className="text-sm">Owner · {listing.owner_display_name || listing.owner_id}</p>
          <p className="text-sm">
            {listing.availability?.replaceAll("_", " ")} · {listing.available_room_count} of{" "}
            {listing.room_count} available
          </p>
          <p className="text-xs text-slate-500">{listingTimes(listing)}</p>
          {listing.restriction ? (
            <div className="space-y-2">
              <p className="font-medium">
                Currently restricted · {housingReasonLabel(listing.restriction.reason_code)}
              </p>
              <p className="text-sm">{formatDateTime(listing.restriction.restricted_at)}</p>
              {listing.restriction.internal_note && (
                <p>Internal note · {listing.restriction.internal_note}</p>
              )}
              <button
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
                disabled={busy}
                onClick={decide}
              >
                Reinstate listing
              </button>
            </div>
          ) : (
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <label className="block text-sm">
                Reason (required)
                <select
                  className={field + " block"}
                  value={reason}
                  disabled={busy}
                  onChange={(e) => setReason(e.target.value as HousingReason)}
                >
                  <option value="">Select a reason…</option>
                  {Object.entries(housingReasons).map(([code, label]) => (
                    <option key={code} value={code}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              {reason && (
                <p className="text-xs text-slate-600">Owner sees “{ownerReasonCopy[reason]}”</p>
              )}
              <label className="block text-sm">
                Internal note (optional)
                <textarea
                  className={field + " block w-full max-w-md"}
                  maxLength={500}
                  value={note}
                  disabled={busy}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <button
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                disabled={!reason || busy}
                onClick={decide}
              >
                Restrict listing
              </button>
            </div>
          )}
        </>
      )}
      {result && (
        <p role="status" className="text-sm text-emerald-800">
          {result}
        </p>
      )}
    </section>
  );
}

type Search = { mode: "suburb" | "owner"; query: string };
function HousingRows({
  search,
  onSelect,
  revision,
}: {
  search?: Search;
  onSelect: (id: string) => void;
  revision: number;
}) {
  const [offset, setOffset] = useState(0),
    [rows, setRows] = useState<(SearchRow | RestrictedRow)[] | null>(null),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setRows(null);
    setError("");
    async function load() {
      try {
        const client = api();
        const page = search
          ? await client.search(search.query, search.mode, offset)
          : await client.restricted(offset);
        if (active) setRows(page);
      } catch (e) {
        if (active) setError(message(e));
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [search, offset, revision]);
  return (
    <section className={panel}>
      <h2 className="text-lg font-semibold">
        {search ? "Search results" : "Currently restricted"}
      </h2>
      {error ? (
        <p role="alert">{error}</p>
      ) : !rows ? (
        <p>Loading…</p>
      ) : rows.length === 0 ? (
        <p>{search ? "No matching listings." : "No restricted listings on this page."}</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {rows.map((row) => (
            <li key={row.housing_listing_id}>
              <button
                className="w-full py-2 text-left hover:bg-slate-50"
                onClick={() => onSelect(row.housing_listing_id)}
              >
                <span className="block text-sm font-semibold">{housingTitle(row)}</span>
                <span className="text-xs text-slate-600">
                  {row.owner_display_name || "Unknown owner"} ·{" "}
                  {"restricted_at" in row
                    ? [
                        housingReasonLabel(row.reason_code),
                        formatDateTime(row.restricted_at),
                        row.appeal_status === "open" ? "Open appeal" : "No open appeal",
                      ].join(" · ")
                    : [
                        row.availability?.replaceAll("_", " "),
                        row.is_restricted ? "Restricted" : "Unrestricted",
                      ].join(" · ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {(offset > 0 || rows?.length === pageSize) && (
        <div className="flex gap-2">
          <button
            className={button}
            disabled={offset === 0}
            onClick={() => setOffset(offset - pageSize)}
          >
            Previous
          </button>
          <button
            className={button}
            disabled={rows?.length !== pageSize}
            onClick={() => setOffset(offset + pageSize)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}

export function HousingModeration({ initialId }: { initialId: string }) {
  const [mode, setMode] = useState<"uuid" | "suburb" | "owner">("uuid"),
    [query, setQuery] = useState(initialId);
  const [id, setId] = useState(uuidPattern.test(initialId) ? initialId : ""),
    [search, setSearch] = useState<Search>(),
    [revision, setRevision] = useState(0);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Listing moderation</h1>
      <form
        className={panel}
        onSubmit={(e) => {
          e.preventDefault();
          if (mode === "uuid") {
            setId(query.trim());
          } else {
            setId("");
            setSearch({ mode, query: query.trim() });
          }
        }}
      >
        <h2 className="text-lg font-semibold">Find a room or whole place</h2>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Lookup method"
            className={field}
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as typeof mode);
              setQuery("");
              setSearch(undefined);
              setId("");
            }}
          >
            <option value="uuid">By UUID</option>
            <option value="suburb">By suburb</option>
            <option value="owner">By owner nickname</option>
          </select>
          <input
            aria-label="Find a room or whole place"
            className={field + " min-w-0 flex-1"}
            placeholder={
              mode === "uuid" ? "Listing UUID" : mode === "owner" ? "Owner nickname" : "Suburb"
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            className={button}
            disabled={mode === "uuid" ? !uuidPattern.test(query.trim()) : !query.trim()}
          >
            Find listing
          </button>
        </div>
      </form>
      {search && (
        <HousingRows
          key={JSON.stringify(search)}
          search={search}
          onSelect={setId}
          revision={revision}
        />
      )}
      {id && <HousingDetail key={id} id={id} onChanged={() => setRevision((v) => v + 1)} />}
      <HousingRows onSelect={setId} revision={revision} />
    </div>
  );
}
