"use client";
import { ReasonChips } from "@/components/admin/reason-chip";
import { useEffect, useState } from "react";
import { trustRead, fmt, panel, type Monitor, type Change } from "@/lib/supabase/admin-trust";
import Link from "next/link";

export function ChangeTable({ rows }: { rows: Change[] }) {
  return (
    <div className="overflow-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            {["User", "Before → after", "Change", "Why", "Applied (Melbourne)"].map((h) => (
              <th key={h} className="p-2">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t">
              <td className="p-2">
                <Link
                  className="rounded-md bg-sky-50 px-2 py-1 font-medium text-sky-800"
                  href={"/admin-super/dashboard/trust/users/" + r.subject_id}
                >
                  {r.nickname || "User details"}
                </Link>
              </td>
              <td>
                {r.before_score} → {r.after_score}
              </td>
              <td>
                {r.delta > 0 ? "+" : ""}
                {r.delta}
              </td>
              <td>
                {r.cause.replaceAll("_", " ")}{" "}
                {r.reasons?.length ? <ReasonChips codes={r.reasons} /> : null}
              </td>
              <td>{fmt(r.applied_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="p-2 text-sm">None yet</p>}
    </div>
  );
}
export function TrustMonitor({
  summary = false,
  revision = 0,
}: {
  summary?: boolean;
  revision?: number;
}) {
  const [m, set] = useState<Monitor | null>(null),
    [error, fail] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    trustRead<Monitor>("monitor", {}, abort.signal)
      .then((x) => {
        if (!abort.signal.aborted) {
          set(x);
          fail("");
        }
      })
      .catch((e) => {
        if (!abort.signal.aborted) {
          set(null);
          fail(e.message);
        }
      });
    return () => abort.abort();
  }, [revision]);
  if (!m) return <p role="status">{error || "Loading monitor…"}</p>;
  const tiles = summary
    ? [
        ["Waiting", m.waiting],
        ["Due within 12h", m.due],
        ["Overdue", m.overdue],
        ["Judged on time · 30d", m.on_time + " / " + m.judged],
        ["Next batch", fmt(m.next_batch)],
        ["Last run", m.runs[0]?.status ?? "No run"],
      ]
    : [
        ["Last run", m.runs[0]?.status ?? "No run"],
        ["Users changed · 24h", m.changed_users],
        ["Latest mismatches", m.batches[0]?.mismatches ?? "Not run"],
        ["Waiting", m.waiting],
        ["Reporters notified · 24h", m.notified],
      ];
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">
        {tiles.map(([k, v]) => (
          <div key={k} className={panel}>
            <div className="text-xs text-slate-600">{k}</div>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      {!summary && (
        <>
          <section className={panel}>
            <h2>Score changes · last 24 hours</h2>
            <ChangeTable rows={m.changes} />
          </section>
          <section className={panel}>
            <h2>Stored versus replayed · 7 days</h2>
            {m.days.map((d) => (
              <p key={d.date}>
                {d.date} ·{" "}
                {d.mismatches === null
                  ? "Not run"
                  : d.mismatches + " mismatches / " + d.checked + " profiles"}
              </p>
            ))}
          </section>
          <section className={panel}>
            <h2>Recent batch runs</h2>
            {m.runs.map((r) => (
              <p key={r.start_time}>
                {fmt(r.start_time)} · {r.status}
              </p>
            ))}
            {m.batches.map((b) => (
              <p key={b.started_at}>
                {fmt(b.started_at)} · {b.verdicts_applied} verdicts applied · {b.scores_changed}{" "}
                scores changed
              </p>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
