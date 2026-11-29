"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  cities,
  cityCounts,
  metrics,
  type Area,
  type Metric,
  type ActivityRow,
} from "@/lib/admin-city-activity";
import { adminApiFetch } from "@/lib/supabase/admin-fetch";
import { moderationHref } from "@/lib/supabase/admin-housing";

const path = "/admin-super/dashboard";
const allCities = "All cities";
const pageSize = 25;
const metricKeys = Object.keys(metrics) as Metric[];
function href(city: string, metric?: Metric, page = 1) {
  const query = new URLSearchParams();
  if (city !== allCities) query.set("city", city);
  if (metric) query.set("metric", metric);
  if (page > 1) query.set("page", String(page));
  return path + (query.size ? "?" + query : "") + "#city-activity";
}
const linkClass =
  "rounded text-sky-700 underline decoration-sky-300 underline-offset-4 hover:text-sky-900 focus-visible:outline-2";
export function CityActivity() {
  const params = useSearchParams();
  const [rows, setRows] = useState<ActivityRow[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await adminApiFetch("/api/admin/city-activity", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok)
          throw new Error(
            res.status === 401 || res.status === 403
              ? "Administrator access is required."
              : "Could not load city activity.",
          );
        const json = await res.json();
        if (!controller.signal.aborted) setRows(json.rows);
      } catch (e) {
        if (!controller.signal.aborted)
          setError(e instanceof Error ? e.message : "Could not load city activity.");
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);
  const areas: (Area | typeof allCities)[] = [allCities, ...cities];
  if (rows?.some((r) => r.city === "Unassigned") || params.get("city") === "Unassigned")
    areas.push("Unassigned");
  const city = areas.find((c) => c === params.get("city")) ?? allCities;
  const metric = metricKeys.find((m) => m === params.get("metric"));
  const filtered =
    metric && rows
      ? rows.filter((r) => r.metric === metric && (city === allCities || r.city === city))
      : [];
  const listLabels =
    metric === "users"
      ? { unit: "users", target: "User", date: "Joined" }
      : metric === "reports"
        ? { unit: "pending reports", target: "Reported target", date: "Reported" }
        : { unit: "listings", target: "Listing", date: "Published" };
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1));
  return (
    <section
      id="city-activity"
      className="scroll-mt-4 space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
    >
      <h2 className="text-lg font-semibold">
        {metric ? city + " · " + metrics[metric] : "City activity"}
      </h2>
      {error ? (
        <div role="alert">
          {error}{" "}
          <button
            className={linkClass}
            onClick={() => {
              setError("");
              setAttempt((n) => n + 1);
            }}
          >
            Retry
          </button>
        </div>
      ) : !rows ? (
        <p role="status">Loading city activity…</p>
      ) : metric ? (
        <>
          <Link className={linkClass} href={href(city)}>
            Back to city activity
          </Link>
          <p className="text-sm text-slate-600">
            {filtered.length.toLocaleString()} {listLabels.unit}
          </p>
          {filtered.length === 0 ? (
            <p>No matching {listLabels.unit}.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    {[listLabels.target, "Location", listLabels.date].map((h) => (
                      <th className="p-3" key={h}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice((page - 1) * pageSize, page * pageSize).map((r) => (
                    <tr key={r.id} className="border-t border-slate-100">
                      <td className="p-3">
                        {metric === "share" || metric === "rent" ? (
                          <Link href={moderationHref(r.id)} className={linkClass}>
                            {r.label}
                          </Link>
                        ) : (
                          r.label
                        )}
                        {r.reason && <div>{r.reason.replaceAll("_", " ")}</div>}
                        <div className="break-all text-xs text-slate-500">{r.id}</div>
                      </td>
                      <td className="p-3">{[r.suburb, r.city].filter(Boolean).join(", ")}</td>
                      <td className="whitespace-nowrap p-3">
                        {new Date(r.date).toLocaleDateString("en-AU")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="City activity pages" className="flex gap-4 text-sm">
              {page > 1 && (
                <Link href={href(city, metric, page - 1)} className={linkClass}>
                  Previous
                </Link>
              )}
              <span>
                Page {page} of {pages}
              </span>
              {page < pages && (
                <Link href={href(city, metric, page + 1)} className={linkClass}>
                  Next
                </Link>
              )}
            </nav>
          )}
        </>
      ) : (
        <>
          <nav className="flex flex-wrap gap-2" aria-label="Filter city activity">
            {areas.map((c) => (
              <Link
                key={c}
                href={href(c)}
                aria-current={city === c ? "page" : undefined}
                className={
                  "rounded-full px-3 py-1 text-sm " +
                  (city === c ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700")
                }
              >
                {c}
              </Link>
            ))}
          </nav>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3 text-left">City</th>
                  {metricKeys.map((m) => (
                    <th className="p-3" key={m}>
                      {metrics[m]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(city === allCities ? areas : [city]).map((c) => {
                  const counts = cityCounts(rows, c);
                  return (
                    <tr key={c} className="border-t border-slate-100">
                      <th className="p-3 text-left" scope="row">
                        {c}
                      </th>
                      {metricKeys.map((m) => (
                        <td className="p-3 tabular-nums" key={m}>
                          <Link
                            href={href(c, m)}
                            className={linkClass}
                            aria-label={c + ", " + metrics[m] + ", " + counts[m]}
                          >
                            {counts[m].toLocaleString()}
                          </Link>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
