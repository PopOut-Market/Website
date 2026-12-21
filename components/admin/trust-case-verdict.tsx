"use client";

import { useRef, useState } from "react";
import { button, trustWritable, trustWrite, type CaseDetail } from "@/lib/supabase/admin-trust";
import { reasonLabel } from "./reason-chip";
import {
  BondStatus,
  RefundStatus,
  bondAmount,
  bondBuyer,
  canCharge,
  reportedNoShowBond,
} from "./trust-case-bond";

const reductions: Record<string, string[]> = {
  no_show: ["late_cancel", "turned_up_late"],
  scam_fraud: ["not_as_described", "price_changed_at_pickup"],
  threats_harassment: ["insults", "rude_or_pushy"],
  sexual_discrimination: ["insults", "rude_or_pushy"],
  insults: ["rude_or_pushy"],
};
const labelFor = (code: string) =>
  code === "late_cancel"
    ? "Cancelled at the last minute"
    : code === "turned_up_late"
      ? "Very late"
      : reasonLabel(code);
export const verdictLabels = {
  confirmed: "Confirmed",
  unconfirmed: "Unconfirmed",
  false: "Not true",
};
const reversal =
  "The item returns to For sale. Eligible credit is recalculated and positive reviews are removed. Eligible buyers have 24 hours to answer an existing meetup.";
const labels = { ...verdictLabels, dismiss: "Dismiss", void: "Void verdict" };
type Action = keyof typeof labels;
const colours = {
  confirmed: "bg-red-700",
  unconfirmed: "bg-slate-700",
  false: "bg-blue-700",
  dismiss: "bg-slate-700",
  void: "bg-slate-700",
};
const actionButton = (action: Action) =>
  colours[action] + " rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const staleMessage = "Case changed. Reload before deciding.";

function Consequences({
  action,
  detail,
  charge,
  reason,
}: {
  action: Action;
  detail: CaseDetail;
  charge: boolean;
  reason: string;
}) {
  const bond = detail.bond;
  const reportedBond = reportedNoShowBond(detail);
  const pastCharge = detail.voided_bonds?.find((b) => b.status === "manual_refund_review");
  const refund = bond?.refund ?? pastCharge?.refund;
  const chargedAmount =
    bond && (bond.state === "charged" || bond.captured_at || bond.charge_id)
      ? bond.amount
      : pastCharge?.amount_cents;
  const snippet = Array.from(reason.trim());
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm">
      {action === "void" ? (
        <>
          <li>The verdict is removed. The score is recalculated at the next batch.</li>
          <li>The case goes back to Waiting.</li>
          {chargedAmount != null && refund && refund.status !== "none" && (
            <li>
              <RefundStatus amount={chargedAmount} refund={refund} />
            </li>
          )}
          {chargedAmount != null &&
            refund?.status !== "full" &&
            !refund?.pending &&
            !refund?.needs_review && (
              <li>
                <strong>{bondAmount(chargedAmount)} was already charged.</strong> Wait for the new
                verdict. PopOut handles the refund only if the review overturns the charge. Check
                automatic processing and Stripe for existing refunds or disputes before taking
                action.
              </li>
            )}
          {bond?.state === "collecting" && !bond.captured_at && !bond.charge_id && (
            <li>
              Check Stripe to see if the charge went through. If it did, wait for the new verdict
              before considering a refund.{" "}
              {bond.deferred_charge
                ? "Otherwise, do not collect."
                : "Otherwise, the hold will be released."}
            </li>
          )}
        </>
      ) : action === "dismiss" ? (
        <li>The case is closed without a verdict.</li>
      ) : (
        <>
          {detail.sale && <li>{action === "false" ? "The sale stays." : reversal}</li>}
          {reportedBond &&
            (action === "confirmed" && charge ? (
              <li>
                <strong>
                  {reportedBond.deferred_charge
                    ? "Allow one charge of " +
                      bondAmount(reportedBond.amount) +
                      " when seller payouts are ready. If needed, the seller has seven days to complete setup."
                    : "Request a charge of " +
                      bondAmount(reportedBond.amount) +
                      " on " +
                      bondBuyer(detail) +
                      "’s card."}{" "}
                  Check the payment result before confirming collection.
                </strong>{" "}
                If you void this verdict, wait for the new decision and check for automatic refunds
                before taking action.
              </li>
            ) : (
              <li>
                {reportedBond.deferred_charge
                  ? "Do not collect the bond."
                  : "Request release of the " + bondAmount(reportedBond.amount) + " hold."}
              </li>
            ))}
        </>
      )}
      {action !== "dismiss" && (
        <li className="whitespace-pre-wrap break-words">
          Reason: “{snippet.slice(0, 80).join("")}
          {snippet.length > 80 && "…"}”
        </li>
      )}
    </ul>
  );
}

export function CaseVerdict({
  detail,
  drafts,
  now,
  onReload,
  onSaved,
}: {
  detail: CaseDetail;
  drafts: Map<string, string>;
  now: number;
  onReload: () => void;
  onSaved: () => void;
}) {
  const waiting = detail.state === "waiting";
  const judged = detail.state === "judged";
  const draftKey = detail.case_key + "/" + (judged ? detail.verdict_id : "waiting");
  const [reason, setReason] = useState(() => drafts.get(draftKey) || "");
  const [voiding, setVoiding] = useState(judged && !!reason);
  const [pending, setPending] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const [error, setError] = useState("");
  const stale = error.includes(staleMessage);
  const valid = !!reason.trim() && Array.from(reason.trim()).length <= 1000;

  const [tag, selectTag] = useState(detail.tag || "");
  const subjective = ["turned_up_late", "rude_or_pushy"].includes(tag);

  const charge = (tag === "no_show" || tag === "late_cancel") && canCharge(detail, now);
  const amount = detail.bond ? bondAmount(detail.bond.amount) : "";
  function edit(value: string) {
    setReason(value);
    if (value) drafts.set(draftKey, value);
    else drafts.delete(draftKey);
    setPending(null);
  }
  async function account(action: string) {
    if (!detail.verdict_id || saving.current || !trustWritable) return;
    if (action !== "warn" && !window.confirm("Ban this account now?")) return;
    saving.current = true;
    setBusy(true);
    try {
      await trustWrite("rule", { verdict: detail.verdict_id, action });
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Account action failed");
      saving.current = false;
      setBusy(false);
    }
  }
  async function save() {
    if (!pending || saving.current || stale || !trustWritable || (pending !== "dismiss" && !valid))
      return;
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      let result: { changed: boolean };
      if (pending === "void") {
        if (!detail.verdict_id) throw new Error(staleMessage);
        result = await trustWrite("void", { verdict: detail.verdict_id, reason: reason.trim() });
      } else {
        result = await trustWrite(tag && tag !== detail.tag ? "judge" : "decide", {
          ...(tag && tag !== detail.tag ? { tag } : {}),
          case: detail.case_key,
          outcome: pending,
          version: detail.version,
          ...(pending === "dismiss" ? {} : { reason: reason.trim() }),
        });
      }
      if (!result.changed) throw new Error(staleMessage);
      drafts.delete(draftKey);
      onSaved();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Decision failed";
      setError(
        message.includes("DECISION_REASON_REQUIRED")
          ? "Enter a verdict reason of 1–1000 characters."
          : message,
      );
      saving.current = false;
      setBusy(false);
    }
  }
  return (
    <section
      aria-label="Verdict"
      className="sticky bottom-0 z-10 max-h-[55dvh] w-full space-y-2 overflow-y-auto border-t border-slate-200 bg-white p-3 shadow-[0_-4px_12px_rgb(15_23_42/0.10)] sm:p-4"
    >
      {pending ? (
        <>
          <h3 aria-live="polite" className="font-semibold">
            Confirm: {labels[pending]}
            {waiting && tag && " · " + labelFor(tag)}
          </h3>
          <Consequences action={pending} detail={detail} reason={reason} charge={charge} />
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h3 className="font-semibold">Verdict</h3>
            {waiting && detail.tag && !detail.sale && (
              <label>
                What happened{" "}
                <select className={button} value={tag} onChange={(e) => selectTag(e.target.value)}>
                  <option value={detail.tag}>{labelFor(detail.tag)} (as reported)</option>
                  {reductions[detail.tag]?.map((code) => (
                    <option key={code} value={code}>
                      {labelFor(code)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {judged && (
            <>
              <strong className="capitalize">
                {detail.evidence === "false" ? "Not true" : detail.evidence || detail.disposition}
              </strong>
              <p className="whitespace-pre-wrap break-words text-sm">
                <strong>Verdict reason</strong> · {detail.decision?.reason || "No reason recorded"}
              </p>
            </>
          )}
          {detail.state === "archive" && (
            <p>
              {detail.category === "share_inspection" ? "Rentals inspection" : "Before 3.2.0"} — not
              scored
            </p>
          )}
          {judged && detail.chosen && <p>What happened · {labelFor(detail.chosen)}</p>}
          {judged && detail.rule_action && (
            <section className="space-y-2 rounded-lg bg-red-50 p-3">
              <h3 className="font-semibold">Account action · rule violation</h3>
              <p>
                {detail.subject?.nickname} ·{" "}
                {detail.rule_action.count === 1
                  ? "1st confirmed rule violation → Warning. A repeat violation requires a separate ban action."
                  : detail.rule_action.count +
                    " confirmed rule violations → Ban account in a separate step."}
              </p>
              {detail.rule_action.action ? (
                <p>{detail.rule_action.action === "warn" ? "Warning sent" : "Account banned"}</p>
              ) : (
                trustWritable && (
                  <div className="flex gap-2">
                    <button
                      disabled={busy}
                      className={actionButton("confirmed")}
                      onClick={() => account(detail.rule_action?.count === 1 ? "warn" : "ban")}
                    >
                      {detail.rule_action.count === 1 ? "Send warning" : "Ban account"}
                    </button>
                    <button disabled={busy} className={button} onClick={() => account("severe")}>
                      Ban now (severe)
                    </button>
                  </div>
                )
              )}
            </section>
          )}
          <BondStatus detail={detail} />
        </>
      )}
      {!trustWritable ? (
        <p className="text-sm text-slate-600">View only</p>
      ) : (
        <>
          {!pending && judged && detail.verdict_id && (
            <button className={button} onClick={() => setVoiding(!voiding)}>
              {voiding ? "Cancel void" : "Void verdict"}
            </button>
          )}
          {!pending && (voiding || (waiting && detail.tag)) && (
            <label className="block text-sm font-semibold">
              {voiding ? "Void reason (required)" : "Reason (required)"}
              {!voiding && (
                <span className="font-normal text-slate-600">
                  {" "}
                  · kept as evidence if the charge is disputed
                </span>
              )}
              <textarea
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-1.5 font-normal"
                rows={2}
                value={reason}
                disabled={busy}
                onChange={(e) => edit(e.target.value)}
              />
              {Array.from(reason.trim()).length > 1000 && (
                <span role="alert" className="text-red-700">
                  Use 1–1000 characters.
                </span>
              )}
            </label>
          )}
          {pending ? (
            <div className="flex gap-2">
              <button className={button} disabled={busy} onClick={() => setPending(null)}>
                Back
              </button>
              <button className={actionButton(pending)} disabled={busy || stale} onClick={save}>
                {busy
                  ? "Saving…"
                  : pending === "void"
                    ? "Confirm void"
                    : pending === "confirmed" && charge
                      ? (detail.bond?.deferred_charge
                          ? "Confirm and allow collection of "
                          : "Confirm and request charge of ") + amount
                      : pending === "dismiss"
                        ? "Confirm dismiss"
                        : "Confirm verdict"}
              </button>
            </div>
          ) : voiding ? (
            <button
              className={button}
              disabled={!valid || stale}
              onClick={() => setPending("void")}
            >
              Review void
            </button>
          ) : (
            waiting && (
              <div className="flex flex-wrap gap-2">
                {detail.tag ? (
                  (Object.keys(verdictLabels) as (keyof typeof verdictLabels)[])
                    .filter((v) => v !== "confirmed" || !subjective)
                    .map((v) => (
                      <button
                        key={v}
                        className={actionButton(v)}
                        disabled={!valid || stale}
                        onClick={() => setPending(v)}
                      >
                        {labels[v]}
                        {charge &&
                          (detail.bond?.deferred_charge
                            ? v === "confirmed"
                              ? " · allow collection"
                              : " · no charge"
                            : v === "confirmed"
                              ? " · request charge of " + amount
                              : " · release")}
                      </button>
                    ))
                ) : (
                  <button className={button} disabled={stale} onClick={() => setPending("dismiss")}>
                    Dismiss
                  </button>
                )}
                {detail.sale && (
                  <p className="w-full text-sm">
                    Confirmed / Unconfirmed → {reversal} Not true → sale stays.
                  </p>
                )}
              </div>
            )
          )}
        </>
      )}
      {error && (
        <div role="alert" className="flex items-center gap-2 text-sm text-red-700">
          {error}
          {stale && (
            <button className={button} onClick={onReload}>
              Reload case
            </button>
          )}
        </div>
      )}
    </section>
  );
}
