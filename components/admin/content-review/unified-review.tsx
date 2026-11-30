"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { getAdminAuthBrowserClient } from "@/lib/supabase/admin-auth-browser-client";
import { adminApiFetch } from "@/lib/supabase/admin-fetch";
import {
  RESTRICTION_REASON_LABELS,
  RESTRICT_REASON_CODES,
  formatAudCents,
  postIdArg,
} from "@/lib/supabase/admin-rpc";
import {
  communityPhotoUrl,
  COMMUNITY_REASON_LABELS,
  type CommunityQueueRow,
} from "@/lib/supabase/admin-content-review";
import { housingReasons, housingTitle, type Listing } from "@/lib/supabase/admin-housing";
import { HousingEvidence } from "@/components/admin/housing-evidence";
import { getPostImageUrl } from "@/lib/supabase/post-image-url";
import { button, panel, fmt } from "@/lib/supabase/admin-trust";

type Domain = "Secondhand" | "Housing" | "Community";
type Item = {
  key: string;
  domain: Domain;
  id: string;
  date: string;
  title: string;
  body: string | null;
  name: string | null;
  owner: string | null;
  price?: string;
  claim?: number;
  version?: string;
  images: (string | null)[];
  housing?: Listing;
};
type Claim = {
  claim_id?: number;
  version?: string;
  post_id: string;
  created_at: string;
  post_status: string;
  price_cents: number | null;
  title: string | null;
  description: string | null;
  photos: string[] | null;
  seller: { id: string; nickname: string | null } | null;
};
type Home = Listing & { version: string; submitted_at: string };
const domains = ["All", "Secondhand", "Housing", "Community"] as const;
import { allPages } from "@/lib/supabase/admin-queue-pages";
async function loadQueue() {
  const [rewarded, unrewarded, homes, posts] = await Promise.all([
    allPages<Claim>("admin_list_pending_claims"),
    allPages<Claim>("admin_list_nonreward_posts"),
    allPages<Home>("admin_list_housing_review"),
    allPages<CommunityQueueRow>("admin_list_community_queue"),
  ]);
  const rows: Item[] = [
    ...[...rewarded, ...unrewarded]
      .filter((x) => x.post_status !== "restricted" && x.post_status !== "deleted")
      .map(
        (x): Item => ({
          key: "s" + x.post_id,
          domain: "Secondhand",
          id: String(x.post_id),
          claim: x.claim_id,
          version: x.version,
          date: x.created_at,
          title: x.title || "Untitled listing",
          body: x.description,
          name: x.seller?.nickname || null,
          owner: x.seller?.id || null,
          price: formatAudCents(x.price_cents),
          images: (x.photos || []).map((p) => getPostImageUrl(p)),
        }),
      ),
    ...homes.map(
      (x): Item => ({
        key: "h" + x.housing_listing_id,
        domain: "Housing",
        id: x.housing_listing_id,
        version: x.version,
        date: x.submitted_at,
        title: housingTitle(x),
        body: x.description || null,
        name: x.owner_display_name || null,
        owner: x.owner_id,
        images: [],
        housing: x,
      }),
    ),
    ...posts.map(
      (x): Item => ({
        key: "c" + x.post_id,
        domain: "Community",
        id: String(x.post_id),
        version: x.version,
        date: x.created_at || x.version,
        title: x.title || x.topic || "Community post",
        body: x.body,
        name: x.author?.nickname || null,
        owner: x.author?.id || null,
        images: (x.photo_paths || []).map(communityPhotoUrl),
      }),
    ),
  ];
  return rows.sort((a, b) => Date.parse(a.date) - Date.parse(b.date) || a.key.localeCompare(b.key));
}
export function UnifiedReview() {
  const [rows, set] = useState<Item[]>([]),
    [domain, filter] = useState<(typeof domains)[number]>("All"),
    [key, choose] = useState(""),
    [rev, refresh] = useState(0),
    [error, fail] = useState(""),
    [notice, flash] = useState(""),
    [loading, load] = useState(true),
    [busy, lock] = useState(false),
    [restrict, ask] = useState(false),
    [reason, pick] = useState(""),
    [counts, cap] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    let live = true;
    load(true);
    fail("");
    set([]);
    loadQueue()
      .then((x) => {
        if (live) set(x);
      })
      .catch((e) => {
        if (live) fail(e.message);
      })
      .finally(() => {
        if (live) load(false);
      });
    adminApiFetch("/api/admin/reward-approved-counts")
      .then(async (r) => (r.ok ? (await r.json()).counts : null))
      .then((c) => {
        if (live) cap(c);
      })
      .catch(() => {
        if (live) cap(null);
      });
    return () => {
      live = false;
    };
  }, [rev]);
  const filtered = rows.filter((x) => domain === "All" || x.domain === domain),
    r = filtered.find((x) => x.key === key) || filtered[0];
  const options =
    r?.domain === "Housing"
      ? housingReasons
      : r?.domain === "Community"
        ? COMMUNITY_REASON_LABELS
        : Object.fromEntries(RESTRICT_REASON_CODES.map((k) => [k, RESTRICTION_REASON_LABELS[k]]));
  async function act(keep: boolean) {
    if (!r || busy) return;
    lock(true);
    fail("");
    flash("");
    try {
      const db = getAdminAuthBrowserClient();
      const resp =
        r.domain === "Housing"
          ? await db.rpc("admin_review_new_housing", {
              p_id: r.id,
              p_version: r.version,
              p_keep: keep,
              p_reason: keep ? null : reason,
            })
          : r.domain === "Community"
            ? await db.rpc(keep ? "admin_review_community_post" : "admin_restrict_community_post", {
                p_post_id: postIdArg(r.id),
                p_version: r.version,
                ...(!keep ? { p_reason_code: reason, p_note: null } : {}),
              })
            : !r.claim
              ? await db.rpc("admin_review_nonreward_post", {
                  p_id: postIdArg(r.id),
                  p_version: r.version,
                  p_keep: keep,
                  p_reason: keep ? null : reason,
                })
              : keep
                ? await db.rpc("admin_review_claim", { p_claim_id: r.claim, p_approve: true })
                : await db.rpc("admin_restrict_post", {
                    p_post_id: postIdArg(r.id),
                    p_reason_code: reason,
                    p_note: null,
                  });
      if (resp.error) throw Error(resp.error.message);
      const result = Array.isArray(resp.data) ? resp.data[0] : resp.data;
      if (result?.result && !["ok", "already_handled"].includes(result.result))
        throw Error("Post " + result.result + ". Refresh the queue.");
      flash(
        result?.changed === false || result?.result === "already_handled"
          ? "Already handled"
          : keep
            ? r.domain === "Secondhand"
              ? result?.credited
                ? "Kept · coins credited"
                : "Kept · no coins credited"
              : "Post kept"
            : "Post restricted",
      );
      ask(false);
      pick("");
      refresh((n) => n + 1);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Action failed");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="space-y-3">
      {error && (
        <p role="alert">
          {error}{" "}
          <button className={button} onClick={() => refresh((n) => n + 1)}>
            Reload
          </button>
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(16rem,1fr)_2fr]">
        <section className={panel + " max-h-[80vh] overflow-y-auto"}>
          <h2 className="font-semibold">
            New posts <span className="font-normal text-slate-500">· oldest first</span>
          </h2>
          <div className="flex flex-wrap gap-1">
            {domains.map((d) => (
              <button
                key={d}
                disabled={busy}
                className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700 aria-pressed:bg-slate-900 aria-pressed:text-white"
                aria-pressed={d === domain}
                onClick={() => {
                  filter(d);
                  choose("");
                  ask(false);
                  pick("");
                }}
              >
                {d} {loading ? "" : rows.filter((x) => d === "All" || x.domain === d).length}
              </button>
            ))}
          </div>
          {loading ? "Loading…" : !error && !filtered.length ? "Queue is empty" : null}
          {filtered.map((x) => (
            <button
              disabled={busy}
              key={x.key}
              className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left ${r?.key === x.key ? "border-slate-300 bg-slate-50" : "border-transparent hover:bg-slate-50"}`}
              onClick={() => {
                choose(x.key);
                ask(false);
                pick("");
              }}
            >
              {x.images[0] && (
                <Image
                  unoptimized
                  src={x.images[0]}
                  alt=""
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-lg object-cover"
                />
              )}
              <span>
                <strong>{x.title}</strong>
                <span className="block text-sm text-slate-600">
                  {x.domain} · {x.price} {x.name}
                </span>
              </span>
            </button>
          ))}
        </section>
        {r && (
          <article className="space-y-4">
            <section className={panel}>
              <p>
                {r.domain} · {fmt(r.date)}
              </p>
              <h2 className="text-xl font-semibold">{r.title}</h2>
              {r.price} {r.name}
              {r.housing ? (
                <HousingEvidence value={r.housing} />
              ) : (
                <>
                  <div className="flex flex-wrap gap-2">
                    {r.images.map(
                      (url, i) =>
                        url && (
                          <a key={i} href={url} target="_blank" rel="noreferrer">
                            <Image
                              unoptimized
                              width={240}
                              height={160}
                              className="h-36 w-auto max-w-full rounded-lg object-contain"
                              src={url}
                              alt={"Photo " + (i + 1)}
                            />
                          </a>
                        ),
                    )}
                  </div>
                  <p className="whitespace-pre-wrap">{r.body}</p>
                </>
              )}
            </section>
            <section className={panel}>
              <h3>Can it stay?</h3>
              {r.domain === "Secondhand" && (
                <p>
                  {!r.claim
                    ? "No reward claim"
                    : counts && r.owner
                      ? ((counts[r.owner] || 0) >= 6 ? "No coins at cap" : "Keep pays +10 coins") +
                        " · " +
                        (counts[r.owner] || 0) +
                        " of 6 used"
                      : "Coin preview unavailable"}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  className="flex-1 rounded-lg bg-emerald-100 p-3 text-left font-semibold text-emerald-900 hover:bg-emerald-200 disabled:opacity-50"
                  disabled={busy}
                  onClick={() => act(true)}
                >
                  Keep
                </button>
                <button
                  className="flex-1 rounded-lg bg-rose-100 p-3 text-left font-semibold text-rose-900 hover:bg-rose-200 disabled:opacity-50"
                  disabled={busy}
                  onClick={() => ask(!restrict)}
                >
                  Restrict
                </button>
              </div>
              {restrict && (
                <div className="flex gap-2">
                  <select
                    aria-label="Restriction reason"
                    value={reason}
                    onChange={(e) => pick(e.target.value)}
                  >
                    <option value="">Choose a reason</option>
                    {Object.entries(options).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <button className={button} disabled={busy || !reason} onClick={() => act(false)}>
                    Confirm restriction
                  </button>
                </div>
              )}
            </section>
          </article>
        )}
      </div>
    </div>
  );
}
