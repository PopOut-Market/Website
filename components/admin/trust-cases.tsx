"use client";
import { FilterPills } from "./filter-pills";
import { ReasonChips } from "./reason-chip";
import Image from "next/image";

import { useEffect, useState } from "react";
import {
  button,
  panel,
  fmt,
  trustRead,
  trustWrite,
  trustWritable,
  type CaseRow,
  type CaseDetail,
  type Monitor,
} from "@/lib/supabase/admin-trust";
import { CaseVerdict, verdictLabels } from "./trust-case-verdict";
import { systemMessageLabel } from "./trust-system-message";
import { CaseTimeline } from "./trust-case-timeline";
import {
  BondChip,
  StripePaymentLink,
  VoidedPayment,
  bondAmount,
  RefundStatus,
} from "./trust-case-bond";
export function CasePayments({ detail, reload }: { detail: CaseDetail; reload: () => void }) {
  if (!Array.isArray(detail.payments))
    return (
      <section className={panel} role="alert">
        <p>Could not load payment history. Reload the case before assessing payments.</p>
        <button className={button} onClick={reload}>
          Reload case
        </button>
      </section>
    );
  if (detail.payments.length === 0)
    return <p className={panel}>No payment requests linked to this case.</p>;
  return detail.payments.map((p) => (
    <PaymentReview key={p.id} payment={p} detail={detail} reload={reload} />
  ));
}

function PaymentReview({
  payment: p,
  detail,
  reload,
}: {
  payment: NonNullable<CaseDetail["payments"]>[number];
  detail: CaseDetail;
  reload: () => void;
}) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"stale" | "failed" | null>(null);
  const fullyRefunded = p.refunded >= p.amount;
  async function record(action: string) {
    if (
      busy ||
      !reason.trim() ||
      Array.from(reason.trim()).length > 1000 ||
      (fullyRefunded && action === "refund_review")
    )
      return;
    setBusy(true);
    setError(null);
    try {
      await trustWrite("payment", {
        case: detail.case_key,
        request: p.id,
        action,
        reason: reason.trim(),
      });
      reload();
    } catch (e) {
      setError(
        e instanceof Error && e.message === "PAYMENT_REVIEW_UNAVAILABLE" ? "stale" : "failed",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={panel}>
      <strong>
        PopOut Pay · {p.state} · {bondAmount(p.amount, true)}
      </strong>
      <p>
        {fmt(p.at)} · {p.id}
      </p>
      {p.fee !== null && p.net !== null && (
        <p>
          Processing {bondAmount(p.fee, true)} · PopOut A$0 · Original net {bondAmount(p.net, true)}
        </p>
      )}
      <p>
        Refunded {bondAmount(p.refunded, true)} {p.refundState} · Dispute {p.dispute ?? "none"}{" "}
        {p.disputeFee != null && bondAmount(p.disputeFee, true)}
      </p>
      {p.intent && (
        <StripePaymentLink
          bond={{ payment_intent_id: p.intent, seller_account: p.account }}
          mode={detail.stripe_mode}
        />
      )}
      {p.reviews.map((entry, i) => (
        <p key={i}>
          {fmt(entry.at)} · {entry.action === "refund_review" ? "Refund review" : "Dispute review"}{" "}
          · {entry.reason}
        </p>
      ))}
      {error === "stale" && (
        <p role="alert">
          Payment status changed. Your review was not saved.{" "}
          <button className={button} onClick={reload}>
            Reload case
          </button>
        </p>
      )}
      {trustWritable && p.state === "paid" && error !== "stale" && (
        <>
          <p>
            Record a review here. An authorised Stripe operator must handle refunds and dispute
            evidence in Stripe.
          </p>
          {fullyRefunded && <p>Fully refunded. Only dispute reviews are available.</p>}
          <textarea
            aria-label="Payment review reason"
            className="w-full rounded-lg border p-2"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          {Array.from(reason.trim()).length > 1000 && (
            <p role="alert">Use at most 1,000 characters.</p>
          )}
          <button
            className={button}
            disabled={
              busy || !reason.trim() || Array.from(reason.trim()).length > 1000 || fullyRefunded
            }
            onClick={() => void record("refund_review")}
          >
            Log refund review
          </button>
          <button
            className={button}
            disabled={busy || !reason.trim() || Array.from(reason.trim()).length > 1000}
            onClick={() => void record("dispute_review")}
          >
            Log dispute review
          </button>
          {error === "failed" && <p role="alert">Could not record the review.</p>}
        </>
      )}
    </section>
  );
}
function Person({ p, label }: { p: CaseDetail["subject"]; label: string }) {
  return (
    <div className="flex gap-2 text-sm">
      <span>{label}</span>
      <strong>{p?.nickname || "Account unavailable"}</strong>
    </div>
  );
}
type Msg = {
  id: string;
  sender_only?: boolean;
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
            if (r.message_type === "system")
              return (
                <div
                  key={r.id}
                  className="mx-auto flex w-fit items-center gap-2 px-3 py-2 text-sm text-slate-600"
                >
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-slate-400" />
                  {systemMessageLabel(r.content)}
                  <time dateTime={r.created_at} className="text-xs text-slate-500">
                    {fmt(r.created_at)}
                  </time>
                </div>
              );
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
                {r.sender_only && (
                  <div className="text-xs text-slate-500">Sender only · Not delivered</div>
                )}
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
function useClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function remaining(due: string, now: number) {
  const ms = Date.parse(due) - now;
  const minutes = Math.ceil(Math.abs(ms) / 60000);
  return (
    (minutes >= 60 ? Math.floor(minutes / 60) + "h" : minutes + "m") +
    (ms < 0 ? " overdue" : " left")
  );
}

function VoidHistory({ detail }: { detail: CaseDetail }) {
  const verdicts = detail.voided_verdicts ?? [];
  const bonds = detail.voided_bonds ?? [];
  const reopened = detail.state === "waiting" && verdicts.length > 0;
  if (!verdicts.length && !bonds.length) return null;
  const byVerdict = new Map(bonds.map((bond) => [bond.verdict_id, bond]));
  return (
    <section
      className={
        reopened ? "space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" : panel
      }
    >
      <h3 className="font-semibold">{reopened ? "Reopened after a void" : "Voided verdict"}</h3>
      {verdicts.map((v) => {
        const bond = byVerdict.get(v.verdict_id);
        const outcome = v.evidence ? verdictLabels[v.evidence] : "Verdict unavailable";
        const reason = v.void_reason ?? bond?.void_reason;
        return (
          <div key={v.verdict_id} className="space-y-1 whitespace-pre-wrap break-words">
            <p>
              {v.decided_at && (
                <>
                  <time dateTime={v.decided_at} className="text-slate-500">
                    {fmt(v.decided_at)}
                  </time>{" "}
                  ·{" "}
                </>
              )}
              {outcome}
              {v.decision_reason != null && <> · “{v.decision_reason}”</>}
            </p>
            <p>
              <time dateTime={v.voided_at} className="text-slate-500">
                {fmt(v.voided_at)}
              </time>{" "}
              · Voided{reopened && v.void_reason != null && <> · “{v.void_reason}”</>}
            </p>
            {!reopened && (
              <p>
                <strong>Void reason</strong> · {reason ?? "No reason recorded"}
              </p>
            )}
            {bond && <VoidedPayment bond={bond} detail={detail} />}
          </div>
        );
      })}
      {!reopened &&
        bonds
          .filter((b) => !verdicts.some((v) => v.verdict_id === b.verdict_id))
          .map((b) => (
            <div key={b.verdict_id} className="space-y-2">
              <p>
                <strong>Void reason</strong> · {b.void_reason ?? "No reason recorded"}
              </p>
              <VoidedPayment bond={b} detail={detail} />
            </div>
          ))}
    </section>
  );
}

export function CaseView({
  caseKey,
  drafts,
  onChange,
}: {
  caseKey: string;
  drafts: Map<string, string>;
  onChange: () => void;
}) {
  const [d, set] = useState<CaseDetail | null>(null);
  const [error, fail] = useState("");
  const [revision, reload] = useState(0);
  const now = useClock();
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
  }, [caseKey, revision]);
  if (!d)
    return (
      <p role="status">
        {error || "Loading case…"}{" "}
        {error && (
          <button className={button} onClick={() => reload((n) => n + 1)}>
            Reload case
          </button>
        )}
      </p>
    );
  const reporter = d.reporter?.nickname || "Reporter";
  const subject = d.subject?.nickname || "Reported user";
  const waiting = d.state === "waiting";
  const reopened = waiting && (d.voided_verdicts?.length ?? 0) > 0;
  return (
    <article className="min-w-0 space-y-4">
      <section className={panel}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">
            {d.sale ? (
              <>
                {reporter} says the trade with {subject} didn’t happen
              </>
            ) : (
              <>
                {reporter} reported {subject}
              </>
            )}
          </h2>
          <span className="text-xs text-slate-600">
            Reported {fmt(d.created_at)}
            {waiting && " · " + remaining(d.due_at, now)}
          </span>
        </div>
        {d.sale && (
          <p>
            Marked sold by {subject} · {fmt(d.sale.sold_at)} · {d.sale.title}
          </p>
        )}
        {reopened && <VoidHistory detail={d} />}
        <div className="flex flex-wrap items-center gap-1">
          <ReasonChips codes={d.reasons} source={d.case_key} />
          {d.bond && <BondChip cents={d.bond.amount} />}
        </div>
        {d.bond?.state === "charged" &&
          !d.voided_bonds?.some((b) => b.charge_id && b.charge_id === d.bond?.charge_id) && (
            <RefundStatus amount={d.bond.amount} refund={d.bond.refund} />
          )}
        {d.note?.trim() && (
          <blockquote className="whitespace-pre-wrap break-words border-l-4 border-slate-300 pl-3">
            {d.note}
          </blockquote>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <Person p={d.reporter} label="Reporter" />
          <Person p={d.subject} label="Reported" />
        </div>
      </section>
      {!!d.related?.length && (
        <section className={panel}>
          <h3 className="font-semibold">Same meetup · earlier records</h3>
          {d.related.map((row) => (
            <div key={row.case_key} className="text-sm">
              {row.reporter} → {row.subject} · {row.source} ·{" "}
              <ReasonChips codes={row.reasons} source={row.case_key} /> · {fmt(row.at)} ·{" "}
              <span
                className={
                  row.outcome === "confirmed"
                    ? "rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800"
                    : "rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700"
                }
              >
                {row.outcome === "voided"
                  ? "Voided"
                  : row.outcome
                    ? verdictLabels[row.outcome]
                    : "Not judged yet"}
                {row.outcome && row.outcome_at && (
                  <>
                    {" "}
                    ·{" "}
                    <time dateTime={row.outcome_at}>
                      {new Date(row.outcome_at).toLocaleTimeString("en-AU", {
                        timeZone: "Australia/Melbourne",
                        timeStyle: "short",
                      })}
                    </time>
                  </>
                )}
              </span>
              {row.note && <p className="whitespace-pre-wrap break-words">{row.note}</p>}
            </div>
          ))}
        </section>
      )}
      <CaseTimeline detail={d} />
      <CasePayments detail={d} reload={() => reload((n) => n + 1)} />
      <Chat detail={d} />
      {!reopened && <VoidHistory detail={d} />}
      <div aria-hidden className="h-8" />
      <CaseVerdict
        detail={d}
        drafts={drafts}
        now={now}
        onReload={() => reload((n) => n + 1)}
        onSaved={() => {
          reload((n) => n + 1);
          onChange();
        }}
      />
    </article>
  );
}

export function TrustCases() {
  const [drafts] = useState(() => new Map<string, string>());
  const now = useClock();
  const [state, filter] = useState("waiting"),
    [offset, page] = useState(0),
    [rows, set] = useState<CaseRow[]>([]),
    [selected, choose] = useState(""),
    [rev, reload] = useState(0),
    [error, fail] = useState(""),
    [loading, load] = useState(true);
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    const a = new AbortController();
    trustRead<Monitor>("monitor", {}, a.signal)
      .then((m) => {
        if (!a.signal.aborted) setCount(m.waiting);
      })
      .catch(() => {
        if (!a.signal.aborted) setCount(null);
      });
    return () => a.abort();
  }, [rev]);
  useEffect(() => {
    const a = new AbortController();
    load(true);
    fail("");
    set([]);
    trustRead<CaseRow[]>("cases", { state, category: "all", offset: String(offset) }, a.signal)
      .then((r) => {
        if (!a.signal.aborted) {
          set(r);
          choose((current) => current || r[0]?.case_key || "");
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
  }, [state, offset, rev]);
  const waitingCount =
    count ??
    (state === "waiting" && !loading && !error && rows.length < 50 ? offset + rows.length : null);
  return (
    <div className="grid items-start gap-4 pb-8 lg:grid-cols-[minmax(13rem,1fr)_minmax(0,3fr)]">
      <section className={panel}>
        <FilterPills
          label="Case status"
          value={state}
          options={{
            waiting: "Waiting" + (waitingCount != null ? " " + waitingCount : ""),
            judged: "Judged",
          }}
          onChange={(v) => {
            if (v === state) return;
            filter(v);
            page(0);
            choose("");
          }}
        />
        <p className="text-xs text-slate-500">
          {state === "waiting" ? "Soonest deadline first" : "Newest decision first"}
        </p>
        {loading ? "Loading…" : error || (!rows.length ? "None yet" : "")}
        {rows.map((r) => (
          <button
            aria-pressed={selected === r.case_key}
            key={r.case_key}
            onClick={() => choose(r.case_key)}
            className="block w-full space-y-2 rounded-lg border border-slate-200 p-3 text-left hover:bg-slate-50 aria-pressed:border-sky-600 aria-pressed:bg-sky-50"
          >
            <span className="flex items-baseline justify-between gap-2">
              <strong className="break-words">
                {r.reporter_name || "Unknown reporter"} → {r.subject_name || "Unknown user"}
              </strong>
              {r.state === "waiting" && (
                <span
                  className={
                    "shrink-0 text-xs font-medium " +
                    (Date.parse(r.due_at) - now < 12 * 3600000 ? "text-red-700" : "text-slate-600")
                  }
                >
                  {remaining(r.due_at, now)}
                </span>
              )}
            </span>
            <span className="flex flex-wrap items-center gap-1">
              {r.reasons.length ? (
                <ReasonChips codes={r.reasons} source={r.case_key} />
              ) : (
                "No recorded reason"
              )}
              {r.bond && <BondChip cents={r.bond.amount_cents} />}
            </span>
          </button>
        ))}
        <div className="flex gap-2">
          <button
            className={button}
            disabled={!offset || loading}
            onClick={() => {
              choose("");
              page(offset - 50);
            }}
          >
            Previous
          </button>
          <button
            className={button}
            disabled={rows.length < 50 || loading}
            onClick={() => {
              choose("");
              page(offset + 50);
            }}
          >
            Next
          </button>
        </div>
      </section>
      {selected && (
        <CaseView
          drafts={drafts}
          key={selected}
          caseKey={selected}
          onChange={() => reload((n) => n + 1)}
        />
      )}
    </div>
  );
}
