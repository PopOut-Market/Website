import {
  button,
  fmt,
  type CaseDetail,
  type VoidedBond,
  type BondRefund,
} from "@/lib/supabase/admin-trust";

export const bondAmount = (cents: number, fixed = false) =>
  "A$" +
  (cents / 100).toLocaleString("en-AU", {
    minimumFractionDigits: fixed || cents % 100 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  });

export function BondChip({ cents }: { cents: number }) {
  return (
    <span className="inline-flex rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-800">
      Bond {bondAmount(cents)}
    </span>
  );
}

export function bondBuyer(detail: CaseDetail) {
  const id = detail.no_show_record?.consent[0]?.buyer_id;
  if (id && id === detail.reporter?.id) return detail.reporter.nickname || "the buyer";
  if (id && id === detail.subject?.id) return detail.subject.nickname || "the buyer";
  return "the buyer";
}

export function reportedNoShowBond(detail: CaseDetail) {
  const bond = detail.bond;
  const buyer = detail.no_show_record?.consent[0]?.buyer_id;
  return bond?.state === "reported" &&
    (detail.tag === "no_show" || detail.tag === "late_cancel") &&
    !detail.from_trade_dispute &&
    (!buyer || buyer === detail.subject?.id)
    ? bond
    : null;
}

export function canCharge(detail: CaseDetail, now: number) {
  const bond = reportedNoShowBond(detail);
  return (
    !!bond?.deadline &&
    Date.parse(bond.deadline) > now &&
    (!(bond.hybrid || bond.deferred_charge) ||
      !!detail.no_show_record?.consent.some(
        (proof) =>
          proof.terms_version === "6" &&
          !!proof.consent_text &&
          !!proof.consent_for &&
          !!detail.subject?.id &&
          proof.buyer_id === detail.subject.id &&
          Date.parse(proof.consent_for) === Date.parse(bond.scheduled_at),
      )) &&
    (bond.deferred_charge === true
      ? bond.amount === 500 &&
        detail.no_show_record?.consent[0]?.buyer_id === detail.subject?.id &&
        !!detail.subject?.id
      : !!bond.capture_before && Date.parse(bond.capture_before) - 5 * 60000 > now) &&
    Date.parse(detail.created_at) > Date.parse(bond.scheduled_at) - 2 * 3600000 &&
    Date.parse(detail.created_at) < Date.parse(bond.scheduled_at) + 86400000
  );
}

export function BondStatus({ detail }: { detail: CaseDetail }) {
  const bond = detail.bond;
  if (detail.bond_disputes?.length) {
    return (
      <div className="space-y-2 text-sm">
        {detail.bond_disputes.map(({ status, submitted_at: submitted, evidence }, index) => (
          <section key={index} className="space-y-1">
            <strong>Bond dispute · {status}</strong>
            {submitted && <p>Submitted {fmt(submitted)}</p>}
            {evidence ? (
              <details className="break-words">
                <summary className="cursor-pointer font-semibold">Submitted evidence</summary>
                <p>{evidence.summary}</p>
                <p>Service date · {evidence.date}</p>
                <p>{evidence.policy}</p>
                <p>{evidence.communication}</p>
                <p>{evidence.service}</p>
                <p>
                  Stripe files · {evidence.policyFile} · {evidence.chatFile} ·{" "}
                  {evidence.serviceFile}
                </p>
              </details>
            ) : (
              <p>No PopOut submission recorded.</p>
            )}
          </section>
        ))}
      </div>
    );
  }
  if (bond?.deferred_charge && bond.state !== "reported") {
    const status =
      bond.awaiting_registration && bond.registration_due
        ? "Waiting for seller payout setup until " +
          fmt(bond.registration_due) +
          ". No payment collected."
        : bond.reason === "registration_expired"
          ? "Payout setup expired. No charge."
          : bond.state === "collecting"
            ? "Collection pending. Check the payment result before confirming receipt."
            : bond.state === "charged"
              ? "Charged. Check refund status separately."
              : bond.state === "scheduled"
                ? "Card saved. No hold or charge."
                : bond.state === "releasing"
                  ? "Reversal pending. Verify the final payment status."
                  : "No collection. Check the payment history before taking action.";
    return (
      <p className="text-sm">
        <BondChip cents={bond.amount} /> {status}
      </p>
    );
  }
  if (!bond || (bond.state !== "held" && bond.state !== "reported")) return null;
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <BondChip cents={bond.amount} />
      {bond.deferred_charge
        ? "Card saved without a hold. Confirming enables one collection attempt once payouts are ready. The seller has seven days to finish setup."
        : "Held on " + bondBuyer(detail) + "’s card · not charged yet"}
      {bond.deadline &&
        " · decide by " +
          fmt(bond.deadline) +
          (bond.deferred_charge ? " or no charge applies" : " or it is released")}
      {reportedNoShowBond(detail) && (
        <span>
          Confirm only if the buyer was responsible. Check who first said they would cancel and
          when, including any request from the seller. Compare both sides’ messages and check-ins
          before and after the report. The cancel button, report time or GPS alone cannot establish
          fault. Distinguish lateness from absence. If the evidence is insufficient, choose
          Unconfirmed.
        </span>
      )}
    </p>
  );
}

export function StripePaymentLink({
  bond,
  mode,
}: {
  bond: Pick<VoidedBond, "payment_intent_id" | "seller_account">;
  mode: CaseDetail["stripe_mode"];
}) {
  const { payment_intent_id: intent, seller_account: account } = bond;
  // Direct charges live under Connect. The first dashboard path segment switches
  // the signed-in account, which a platform operator cannot do for an Express seller.
  const link =
    (mode === "test" || mode === "live") &&
    account &&
    /^acct_[A-Za-z0-9]+$/.test(account) &&
    intent &&
    /^pi_[A-Za-z0-9]+$/.test(intent)
      ? `https://dashboard.stripe.com/${mode === "test" ? "test/" : ""}connect/accounts/${account}/payments/${intent}`
      : null;
  return link ? (
    <a className={button + " inline-block"} href={link} target="_blank" rel="noreferrer">
      Open payment in Stripe ↗
    </a>
  ) : (
    <span>Stripe payment link unavailable.</span>
  );
}

export function RefundStatus({ refund, amount }: { refund?: BondRefund | null; amount: number }) {
  if (!refund)
    return <p>Refund status unavailable. Verify the original payment in Stripe before acting.</p>;
  if (refund.status === "none") return <p>Not refunded · Checked {fmt(refund.checked_at)}</p>;
  return (
    <div className="space-y-1 text-sm">
      <p>
        <strong>
          {refund.status === "full"
            ? "Fully refunded"
            : refund.refunded > 0
              ? "Partially refunded"
              : "No refund completed"}
        </strong>{" "}
        {bondAmount(refund.refunded, true)} of {bondAmount(amount, true)}
        {" · "}Checked {fmt(refund.checked_at)}
      </p>
      {refund.status === "full" && <p>No further refund is due.</p>}
      {refund.pending > 0 && (
        <p>
          Refund pending · {bondAmount(refund.pending, true)}. Wait for Stripe before taking action.
        </p>
      )}
      {refund.needs_review && (
        <p>Refund failed, cancelled or requires action. Review the refund in Stripe.</p>
      )}
    </div>
  );
}

export function VoidedPayment({ bond, detail }: { bond: VoidedBond; detail: CaseDetail }) {
  const { payment_intent_id: intent, charge_id: charge, seller_account: account } = bond;
  const shortId = (id: string | null) =>
    id ? id.slice(0, id.indexOf("_") + 1) + "…" + id.slice(-6) : "Unavailable";
  return (
    <div className="space-y-2 rounded-lg border border-slate-200 p-3 text-sm">
      <p className="flex flex-wrap items-center gap-2">
        <BondChip cents={bond.amount_cents} />
        {bond.status === "manual_refund_review" ? (
          <>
            Charged {bond.captured_at && fmt(bond.captured_at)} ·{" "}
            {bondAmount(bond.amount_cents, true)}
          </>
        ) : bond.status === "settlement_pending" ? (
          "Release in progress"
        ) : (
          "Released — nothing was charged"
        )}
      </p>
      {bond.status === "manual_refund_review" && (
        <>
          <RefundStatus refund={bond.refund} amount={bond.amount_cents} />
          {bond.refund?.status !== "full" &&
            !bond.refund?.pending &&
            !bond.refund?.needs_review && (
              <p className="rounded-lg bg-red-50 p-3 text-red-900">
                {detail.state === "waiting" && "Finish the review first. "}
                Check the final verdict. If it upholds the charge, a change of reason alone does not
                warrant a refund. If it overturns the charge, PopOut refunds only the remaining
                balance to {bondBuyer(detail)}’s original card. Check the original bond payment in
                Stripe for refunds and disputes first. Wait for pending refunds. Do not refund
                twice.
              </p>
            )}
          <p className="break-words">
            <strong>Payment</strong> · {shortId(intent)} / {shortId(charge)} / {shortId(account)}
          </p>
          <StripePaymentLink bond={bond} mode={detail.stripe_mode} />
        </>
      )}
    </div>
  );
}
