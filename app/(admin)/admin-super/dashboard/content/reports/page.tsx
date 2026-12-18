"use client";
import { CommunityReportEvidence } from "@/components/admin/content-report-evidence";
import { ReasonChip } from "@/components/admin/reason-chip";
import { FilterPills } from "@/components/admin/filter-pills";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApiFetch } from "@/lib/supabase/admin-fetch";
import { button, fmt, panel } from "@/lib/supabase/admin-trust";
import { COMMUNITY_REASON_LABELS } from "@/lib/supabase/admin-content-review";
import { RESTRICTION_REASON_LABELS, RESTRICT_REASON_CODES } from "@/lib/supabase/admin-rpc";
import { housingReasons } from "@/lib/supabase/admin-housing";
import { HousingReport } from "@/components/admin/housing-evidence";
import { getPostImageUrl } from "@/lib/supabase/post-image-url";

type Row = {
  id: string;
  domain: string;
  target_kind: string;
  target_id: string | null;
  author_id: string | null;
  created_at: string;
  status: string;
  reason: string;
  details: string | null;
  title: string | null;
  body: string | null;
  photos: (string | null)[];
  restricted: boolean;
  version: string | null;
};
function Listing({ id }: { id: string }) {
  const [post, set] = useState<{ title: string; description: string; photos: string[] } | null>(
      null,
    ),
    [error, fail] = useState("");
  useEffect(() => {
    const a = new AbortController();
    adminApiFetch("/api/admin/report-detail?postId=" + encodeURIComponent(id), { signal: a.signal })
      .then(async (r) => {
        if (!r.ok) throw Error("Unable to load listing");
        const d = await r.json();
        if (!a.signal.aborted) set(d.post);
      })
      .catch((e) => {
        if (!a.signal.aborted) fail(e.message);
      });
    return () => a.abort();
  }, [id]);
  return (
    <div>
      {error || post?.description}
      {post?.photos
        ?.map((p) => getPostImageUrl(p))
        .filter((url): url is string => !!url)
        .map((p) => (
          <Image
            unoptimized
            width={240}
            height={160}
            key={p}
            src={p}
            className="inline max-h-28"
            alt="Reported listing"
          />
        ))}
    </div>
  );
}
export default function Reports() {
  const [rows, set] = useState<Row[]>([]),
    [rev, refresh] = useState(0),
    [err, fail] = useState(""),
    [message, flash] = useState(""),
    [status, filter] = useState("pending"),
    [selected, choose] = useState(""),
    [busy, lock] = useState(false),
    [reason, pick] = useState(""),
    [loading, load] = useState(true);
  useEffect(() => {
    const a = new AbortController();
    set([]);
    load(true);
    fail("");
    (async () => {
      const all: Row[] = [];
      for (let i = 0; ; i += 50) {
        const res = await adminApiFetch("/api/admin/content-reports?offset=" + i, {
          signal: a.signal,
        });
        const d = await res.json();
        if (!res.ok) throw Error(d.error);
        all.push(...d);
        if (d.length < 50) break;
      }
      if (!a.signal.aborted) set(all);
    })()
      .catch((e) => {
        if (!a.signal.aborted) fail(e.message);
      })
      .finally(() => {
        if (!a.signal.aborted) load(false);
      });
    return () => a.abort();
  }, [rev]);
  const visible = rows.filter((r) => status === "all" || r.status === status),
    r = visible.find((x) => x.domain + x.id === selected) || visible[0];
  const options =
    r?.domain === "Housing"
      ? housingReasons
      : r?.domain === "Community"
        ? COMMUNITY_REASON_LABELS
        : Object.fromEntries(RESTRICT_REASON_CODES.map((k) => [k, RESTRICTION_REASON_LABELS[k]]));
  async function act(action: string) {
    if (!r || busy) return;
    lock(true);
    fail("");
    try {
      const res = await adminApiFetch("/api/admin/content-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: action === "reinstate" ? r.target_id : r.id,
          domain: r.domain,
          action,
          reason,
          version: r.version,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      flash(data.changed ? "Decision recorded" : "Already handled");
      pick("");
      refresh((n) => n + 1);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Decision failed");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="space-y-3">
      <FilterPills
        label="Report status"
        value={status}
        options={{
          pending: "Pending",
          all: "All",
          actioned: "Actioned",
          dismissed: "Dismissed",
          reviewed: "Reviewed",
        }}
        onChange={(v) => {
          filter(v);
          pick("");
        }}
      />
      {err && <p role="alert">{err}</p>}
      {message && <p role="status">{message}</p>}
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_2fr]">
        <section className={panel}>
          <h2>Content reports</h2>
          {loading ? "Loading…" : !err && !visible.length ? "None yet" : null}
          {visible.map((x) => (
            <button
              disabled={busy}
              className="block w-full border-t p-2 text-left"
              key={x.domain + x.id}
              onClick={() => {
                choose(x.domain + x.id);
                pick("");
              }}
            >
              <strong>
                {x.title || (
                  <ReasonChip
                    code={x.reason}
                    source={x.domain === "Community" ? "Community" : "post"}
                  />
                )}
              </strong>
              <p>
                {x.domain === "Housing" ? "Rooms" : x.domain} · {x.target_kind} ·{" "}
                {fmt(x.created_at)}
              </p>
            </button>
          ))}
        </section>
        {r && (
          <article className={panel}>
            <h2>{r.title || r.target_kind}</h2>
            <p>
              <ReasonChip
                code={r.reason}
                source={r.domain === "Community" ? "Community" : "post"}
              />{" "}
              · {r.status}
            </p>
            {r.domain === "Community" ? (
              <CommunityReportEvidence report={r} />
            ) : (
              <p className="whitespace-pre-wrap">{r.details || r.body}</p>
            )}
            {r.domain === "Housing" && r.target_id && (
              <HousingReport key={r.id} id={r.target_id} reportId={r.id} />
            )}
            {r.domain === "Secondhand" && r.target_id && <Listing key={r.id} id={r.target_id} />}
            {r.photos.map(
              (p, i) =>
                p && (
                  <a key={i} href={p} target="_blank" rel="noreferrer">
                    <Image
                      unoptimized
                      width={240}
                      height={160}
                      className="inline max-h-32"
                      src={p}
                      alt={"Report evidence " + (i + 1)}
                    />
                  </a>
                ),
            )}
            {r.author_id && (
              <Link
                className="inline-flex rounded-lg bg-sky-50 px-3 py-1.5 text-sm font-semibold text-sky-800"
                href={"/admin-super/dashboard/trust/users/" + r.author_id}
              >
                {r.target_kind === "reply" ? "Comment author" : "Author"} · Trust &amp; Safety
              </Link>
            )}
            {r.status === "pending" && (
              <div className="flex flex-wrap gap-2">
                <FilterPills
                  label="Restriction reason"
                  options={options}
                  value={reason}
                  onChange={pick}
                />
                <button
                  disabled={busy || !reason || !r.target_id}
                  className={button}
                  onClick={() => act("restrict")}
                >
                  Restrict
                </button>
                <button disabled={busy} className={button} onClick={() => act("dismiss")}>
                  Dismiss
                </button>
              </div>
            )}
            {r.target_kind === "reply" && r.restricted && (
              <button className={button} disabled={busy} onClick={() => act("reinstate")}>
                Reinstate comment
              </button>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
