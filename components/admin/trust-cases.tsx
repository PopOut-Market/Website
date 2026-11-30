"use client";
import { FilterPills } from "./filter-pills";
import { ReasonChip, ReasonChips, seriousReason } from "./reason-chip";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  button,
  panel,
  fmt,
  trustRead,
  trustWrite,
  type CaseRow,
  type CaseDetail,
  type Party,
} from "@/lib/supabase/admin-trust";
import { TrustMonitor } from "./trust-monitor";
const userLink = (id: string) => "/admin-super/dashboard/trust/users/" + id;
function Person({ p, label }: { p: Party | null; label: string }) {
  return (
    <section className={panel}>
      <h3>{label}</h3>
      {p ? (
        <>
          <Link
            href={userLink(p.id)}
            className="rounded-md bg-slate-100 px-2 py-1 font-semibold text-slate-800 hover:bg-slate-200"
          >
            {p.nickname}
          </Link>
          <p>
            Trust Meter {p.score} · {p.trades} trades
          </p>
          <p>
            Warning {p.warning_used ? "used" : "available"} · {p.filed} filed · {p.received}{" "}
            received
          </p>
          <details>
            <summary>Past verdicts</summary>
            {p.past.length === 0
              ? "None yet"
              : p.past.map((v) => (
                  <p key={v.id}>
                    {fmt(v.decided_at)} · {v.direction} · <ReasonChip code={v.reason} /> ·{" "}
                    {v.evidence}
                    {v.voided_at ? " · voided" : ""}
                  </p>
                ))}
          </details>
        </>
      ) : (
        <p>Account unavailable</p>
      )}
    </section>
  );
}
type Msg = {
  id: string;
  sender_id: string | null;
  content: string | null;
  message_type: string;
  created_at: string;
  photo: string | null;
};
function Chat({ detail }: { detail: CaseDetail }) {
  const [thread, setThread] = useState(detail.threads[0] || ""),
    [offset, page] = useState(0),
    [rows, setRows] = useState<Msg[]>([]),
    [error, fail] = useState(""),
    [retry, reload] = useState(0);
  useEffect(() => {
    const a = new AbortController();
    setRows([]);
    fail("");
    if (thread)
      trustRead<Msg[]>(
        "messages",
        { case: detail.case_key, thread, offset: String(offset) },
        a.signal,
      )
        .then((r) => {
          if (!a.signal.aborted) setRows(r);
        })
        .catch((e) => {
          if (!a.signal.aborted) fail(e.message);
        });
    return () => a.abort();
  }, [detail.case_key, thread, offset, retry]);
  return (
    <section className={panel}>
      <h3>Chat history</h3>
      {detail.threads.length === 0 ? (
        <p>No shared chat record</p>
      ) : (
        <>
          <FilterPills
            label="Shared chat"
            value={thread}
            options={Object.fromEntries(detail.threads.map((t, i) => [t, "Chat " + (i + 1)]))}
            onChange={(t) => {
              setThread(t);
              page(0);
            }}
          />
          {rows.map((r) => {
            const reporter = r.sender_id != null && r.sender_id === detail.reporter?.id;
            const subject = r.sender_id != null && r.sender_id === detail.subject?.id;
            const name = reporter
              ? detail.reporter?.nickname || "Reporter"
              : subject
                ? detail.subject?.nickname || "Reported user"
                : "System";
            return (
              <div
                key={r.id}
                className={
                  "w-fit max-w-[85%] rounded-xl px-3 py-2 text-sm " +
                  (reporter
                    ? "mr-auto bg-slate-100"
                    : subject
                      ? "ml-auto bg-blue-50"
                      : "mx-auto bg-white text-slate-500")
                }
              >
                <strong>{name}</strong>{" "}
                <span className="text-xs text-slate-500">{fmt(r.created_at)}</span>
                {r.message_type === "image" ? (
                  r.photo ? (
                    <a href={r.photo} target="_blank" rel="noreferrer">
                      <Image
                        unoptimized
                        width={240}
                        height={160}
                        loading="lazy"
                        className="max-h-48 rounded"
                        src={r.photo}
                        alt="Chat attachment"
                      />
                    </a>
                  ) : (
                    <p>Photo unavailable</p>
                  )
                ) : (
                  <p className="whitespace-pre-wrap">{r.content}</p>
                )}
              </div>
            );
          })}
          <div className="flex gap-2">
            <button className={button} disabled={!offset} onClick={() => page(offset - 50)}>
              Previous
            </button>
            <button
              className={button}
              disabled={rows.length < 50}
              onClick={() => page(offset + 50)}
            >
              Next
            </button>
            <button className={button} onClick={() => reload(retry + 1)}>
              Refresh photos
            </button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
export function CaseView({ caseKey, onChange }: { caseKey: string; onChange: () => void }) {
  const [d, set] = useState<CaseDetail | null>(null),
    [err, fail] = useState(""),
    [busy, lock] = useState(false),
    [rev, reload] = useState(0),
    [reason, note] = useState(""),
    [voiding, showVoid] = useState(false);
  useEffect(() => {
    const a = new AbortController();
    set(null);
    fail("");
    trustRead<CaseDetail>("detail", { case: caseKey }, a.signal)
      .then((r) => {
        if (!a.signal.aborted) set(r);
      })
      .catch((e) => {
        if (!a.signal.aborted) fail(e.message);
      });
    return () => a.abort();
  }, [caseKey, rev]);
  if (!d) return <p role="status">{err || "Loading case…"}</p>;
  const subjective = ["turned_up_late", "rude_or_pushy"].includes(d.tag || "");
  const severe = seriousReason(d.tag || "");
  async function decide(outcome: string) {
    if (!d || busy) return;
    lock(true);
    fail("");
    try {
      await trustWrite(
        outcome === "void" ? "void" : "decide",
        outcome === "void"
          ? { verdict: d.verdict_id!, reason }
          : { case: d.case_key, outcome, version: d.version },
      );
      showVoid(false);
      note("");
      reload((n) => n + 1);
      onChange();
    } catch (e) {
      fail(e instanceof Error ? e.message : "Decision failed");
    } finally {
      lock(false);
    }
  }
  const who = (id: string | null) =>
    id === d.reporter?.id
      ? "Reporter"
      : id === d.subject?.id
        ? "Reported user"
        : "System or unavailable";
  return (
    <article className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Person p={d.reporter} label="Reporter" />
        <Person p={d.subject} label="Reported user" />
      </div>
      <section className={panel}>
        <p>
          {fmt(d.created_at)} ·{" "}
          {d.reasons.length ? (
            <ReasonChips codes={d.reasons} source={d.case_key} />
          ) : (
            "No recorded reason"
          )}
        </p>
        <p className="whitespace-pre-wrap">{d.note || "No private note"}</p>
      </section>
      <section className={panel}>
        <h3>Appointment timeline</h3>
        {!d.appointments.length && <p>No linked appointment</p>}
        {d.appointments.map((a) => (
          <div key={a.id} className="border-t py-2">
            <p>
              Scheduled {fmt(a.scheduled_at)} · {a.status}
            </p>
            <p>
              Proposed by {who(a.proposer_id)} · {fmt(a.proposed_at)}
            </p>
            {a.accepted_at && (
              <p>
                Accepted by {who(a.recipient_id)} · {fmt(a.accepted_at)}
              </p>
            )}
            {a.declined_at && (
              <p>
                Declined by {who(a.recipient_id)} · {fmt(a.declined_at)}
              </p>
            )}
            {a.cancelled_at && (
              <p>
                Cancelled by {who(a.cancelled_by)} · {fmt(a.cancelled_at)}
              </p>
            )}
            {[d.reporter, d.subject].filter(Boolean).map((p) => (
              <p key={p.id}>
                {who(p.id)} ·{" "}
                {a.arrivals
                  .filter((z) => z.user_id === p.id)
                  .map(
                    (z) =>
                      fmt(z.checked_at) +
                      (z.accuracy_m === null ? "" : " (±" + z.accuracy_m + " m)"),
                  )
                  .join(", ") || "No check-in record"}
              </p>
            ))}
          </div>
        ))}
      </section>
      <Chat detail={d} />
      <section className={panel}>
        <h3 className="font-semibold">Verdict</h3>
        {d.state === "archive" ? (
          <strong>Before 3.2.0 — not scored</strong>
        ) : d.state === "judged" ? (
          <>
            <strong>{d.evidence || d.disposition}</strong>
            {d.verdict_id && (
              <button className={button} onClick={() => showVoid(!voiding)}>
                Void verdict
              </button>
            )}
            {voiding && (
              <>
                <textarea
                  aria-label="Reason for voiding"
                  value={reason}
                  onChange={(e) => note(e.target.value)}
                />
                <button
                  className={button}
                  disabled={busy || !reason.trim()}
                  onClick={() => decide("void")}
                >
                  Confirm void
                </button>
              </>
            )}
          </>
        ) : (
          <>
            {d.tag ? (
              <p>
                {subjective
                  ? "Counts only when another neighbour reports the same type of problem."
                  : severe
                    ? "Confirmed serious evidence can affect the score at the next batch."
                    : d.subject?.warning_used
                      ? "Warning already used. A confirmed qualifying offence can reduce the score at the next batch."
                      : "Warning available. If this is the first qualifying offence at the next batch, it uses the warning and the score stays the same."}
              </p>
            ) : (
              <p>No Trust Meter reason</p>
            )}
            <div className="flex flex-wrap gap-2">
              {(d.tag
                ? [
                    ...(!subjective ? [["confirmed", "Confirmed"]] : []),
                    ["unconfirmed", "Unconfirmed"],
                    ["false", "Not true"],
                  ]
                : [["dismiss", "Dismiss"]]
              ).map(([v, l]) => (
                <button
                  key={v}
                  className={
                    v === "confirmed"
                      ? "rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                      : v === "false"
                        ? "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                        : v === "unconfirmed"
                          ? "rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                          : button
                  }
                  disabled={busy}
                  onClick={() => decide(v)}
                >
                  {l}
                </button>
              ))}
              {(severe || !d.tag) && d.subject && (
                <Link
                  className={button}
                  href={userLink(d.subject.id) + "?case=" + encodeURIComponent(caseKey)}
                >
                  Account action
                </Link>
              )}
            </div>
          </>
        )}
        {err && <p role="alert">{err}</p>}
      </section>
    </article>
  );
}
function remaining(due: string, now: number) {
  const ms = Date.parse(due) - now;
  const minutes = Math.ceil(Math.abs(ms) / 60000);
  return Math.floor(minutes / 60) + "h " + (minutes % 60) + "m " + (ms < 0 ? "overdue" : "left");
}
export function TrustCases() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const [state, filter] = useState("waiting"),
    [category, kind] = useState("all"),
    [offset, page] = useState(0),
    [rows, set] = useState<CaseRow[]>([]),
    [selected, choose] = useState(""),
    [rev, reload] = useState(0),
    [error, fail] = useState(""),
    [loading, load] = useState(true);
  useEffect(() => {
    const a = new AbortController();
    load(true);
    fail("");
    set([]);
    trustRead<CaseRow[]>("cases", { state, category, offset: String(offset) }, a.signal)
      .then((r) => {
        if (!a.signal.aborted) {
          set(r);
          load(false);
        }
      })
      .catch((e) => {
        if (!a.signal.aborted) {
          fail(e.message);
          load(false);
        }
      });
    return () => a.abort();
  }, [state, category, offset, rev]);
  return (
    <div className="space-y-4">
      <TrustMonitor summary revision={rev} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(16rem,1fr)_2fr]">
        <section className={panel}>
          <div className="flex flex-wrap gap-2">
            <FilterPills
              label="Case status"
              value={state}
              options={{
                waiting: "Waiting",
                judged: "Judged",
                archive: "Before 3.2.0 — not scored",
              }}
              onChange={(v) => {
                filter(v);
                page(0);
                choose("");
              }}
            />
            <FilterPills
              label="Source"
              value={category}
              options={{ all: "All", rating: "Ratings", report: "User reports" }}
              onChange={(v) => {
                kind(v);
                page(0);
                choose("");
              }}
            />
          </div>
          {loading ? "Loading…" : error || (!rows.length ? "None yet" : "")}
          {rows.map((r) => (
            <button
              aria-pressed={selected === r.case_key}
              className="block w-full space-y-2 rounded-lg border border-slate-200 p-3 text-left hover:bg-slate-50 aria-pressed:border-sky-600 aria-pressed:bg-sky-50 aria-pressed:ring-1 aria-pressed:ring-sky-600"
              onClick={() => choose(r.case_key)}
              key={r.case_key}
            >
              <span className="block font-semibold">
                {r.reporter_name || "Unknown reporter"} → {r.subject_name || "Unknown user"}
              </span>
              {r.reasons.length ? (
                <ReasonChips codes={r.reasons} source={r.case_key} />
              ) : (
                "No recorded reason"
              )}
              <span className="block text-xs text-slate-600">
                {fmt(r.created_at)}
                {r.state === "waiting" && (
                  <>
                    {" "}
                    · <strong>{remaining(r.due_at, now)}</strong>
                  </>
                )}
              </span>
            </button>
          ))}
          <div className="flex gap-2">
            <button
              className={button}
              disabled={!offset}
              onClick={() => {
                choose("");
                page(offset - 50);
              }}
            >
              Previous
            </button>
            <button
              className={button}
              disabled={rows.length < 50}
              onClick={() => {
                choose("");
                page(offset + 50);
              }}
            >
              Next
            </button>
          </div>
        </section>
        {rows.some((row) => row.case_key === selected) && (
          <CaseView key={selected} caseKey={selected} onChange={() => reload((n) => n + 1)} />
        )}
      </div>
    </div>
  );
}
