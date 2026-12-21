import { adminApiFetch } from "./admin-fetch";

export async function trustRead<T>(
  op: string,
  query: Record<string, string> = {},
  signal?: AbortSignal,
): Promise<T> {
  const res = await adminApiFetch("/api/admin/trust/" + op + "?" + new URLSearchParams(query), {
    signal,
    cache: "no-store",
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error || "Unable to load Trust & Safety.");
  return body as T;
}
export async function trustWrite<T = unknown>(op: string, body: Record<string, string>) {
  const res = await adminApiFetch("/api/admin/trust/" + op, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result?.error || "Action failed.");
  return result as T;
}

export type CaseRow = {
  bond: { amount_cents: number; state: string; decision_due: string | null } | null;
  reporter_name?: string | null;
  subject_name?: string | null;
  case_key: string;
  category: string;
  reasons: string[];
  created_at: string;
  due_at: string;
  state: string;
  evidence: string | null;
};
export type Past = {
  id: string;
  reason: string;
  evidence: string;
  decided_at: string;
  voided_at: string | null;
  direction: string;
};
export type Party = {
  id: string;
  nickname: string;
  score: number;
  banned: boolean;
  trades: number;
  warning_used: boolean;
  filed: number;
  received: number;
  past: Past[];
};
export type Location = { lat: number | null; lng: number | null };
export type Arrival = Location & {
  user_id: string | null;
  checked_at: string;
  accuracy_m: number | null;
};
export type Meetup = Location & {
  id: string;
  label: string | null;
  proposed_at: string;
  proposer_id: string | null;
  recipient_id: string | null;
  accepted_at: string | null;
  cancelled_at: string | null;
  cancelled_by: string | null;
  status: string;
  scheduled_at: string;
  proposer_going_at: string | null;
  recipient_going_at: string | null;
};
export type Appointment = Meetup & {
  closed_at?: string | null;
  time_agreed_at?: string | null;
  time_changes?: { at: string; from: string; to: string }[];
  conversation_id: string;
  declined_at: string | null;
  arrivals: Arrival[];
};
export type BondRefund = {
  status: "none" | "partial" | "pending" | "review" | "full";
  refunded: number;
  pending: number;
  needs_review: boolean;
  checked_at: string;
};
export type Bond = {
  hybrid?: boolean;
  deferred_charge?: boolean;
  registration_due?: string | null;
  awaiting_registration?: boolean;
  refund?: BondRefund | null;
  id: string;
  state: string;
  amount: number;
  report_at: string | null;
  deadline: string | null;
  scheduled_at: string;
  capture_before: string | null;
  captured_at: string | null;
  reason: string | null;
  intent_id: string | null;
  charge_id: string | null;
  seller_account: string | null;
};
export type VoidedVerdict = {
  verdict_id: string;
  evidence: "confirmed" | "unconfirmed" | "false" | null;
  decision_reason: string | null;
  decided_at: string | null;
  decided_by: string | null;
  voided_at: string;
  voided_by: string;
  void_reason: string | null;
};
export type VoidedBond = {
  refund?: BondRefund | null;
  verdict_id: string;
  status: "manual_refund_review" | "settlement_pending" | "not_charged" | "released";
  amount_cents: number;
  currency: string;
  payment_intent_id: string | null;
  charge_id: string | null;
  seller_account: string | null;
  captured_at: string | null;
  capture_time_source: string | null;
  voided_at: string;
  void_reason: string | null;
};
export type CaseDetail = Omit<CaseRow, "bond"> & {
  block_events?: { actor: string; blocked: boolean; at: string }[];
  conversation_arrivals?: (Arrival & { appointment_id: string | null })[] | null;
  appointment_id: string | null;
  from_trade_dispute: boolean;
  bond: Bond | null;
  // null or absent means unavailable, only [] confirms an empty ledger.
  payments?: null | Array<{
    id: string;
    at: string;
    state: string;
    amount: number;
    fee: number | null;
    net: number | null;
    account: string;
    intent: string | null;
    refunded: number;
    refundState: string | null;
    dispute: string | null;
    disputeFee: number | null;
    reviews: Array<{ at: string; reason: string; action: string }>;
  }>;
  bond_disputes?: {
    status: "opened" | "submitted" | "won" | "lost";
    submitted_at: string | null;
    evidence: {
      policy: string;
      communication: string;
      service: string;
      summary: string;
      date: string;
      policyFile: string;
      chatFile: string;
      serviceFile: string;
    } | null;
  }[];
  voided_bonds?: VoidedBond[];
  voided_verdicts: VoidedVerdict[];
  decision?: { reason: string | null; actor: string | null; at: string; snapshot: unknown } | null;
  stripe_mode?: "test" | "live" | null;
  no_show_record?: {
    appointment: (Meetup & { cancelled_by_sale: boolean; closed_at: string | null }) | null;
    arrivals: (Location & { user: string | null; at: string; accuracy_m: number | null })[];
    messages: {
      id: string;
      actor: string | null;
      at: string;
      type: string;
      text: string | null;
      sender_only?: boolean;
      image_path: string | null;
    }[];
    consent: {
      buyer_id: string;
      terms_version?: string;
      consent_for?: string;
      consent_text?: string;
    }[];
    report: { case: string; at: string; reasons: string[]; note: string | null };
  } | null;
  tag: string | null;
  version: string;
  subject: Pick<Party, "id" | "nickname"> | null;
  reporter: Pick<Party, "id" | "nickname"> | null;
  chosen?: string | null;
  sale?: { title: string; sold_at: string } | null;
  related?: {
    outcome?: "confirmed" | "unconfirmed" | "false" | "voided" | null;
    outcome_at?: string | null;
    case_key: string;
    reporter: string;
    subject: string;
    source: string;
    reasons: string[];
    note: string | null;
    at: string;
  }[];
  rule_action?: { count: number; action: string | null } | null;
  note: string | null;
  verdict_id: string | null;
  disposition: string | null;
  threads: string[];
  appointments: Appointment[];
};
export type Change = {
  reasons?: string[];
  id: number;
  subject_id: string;
  nickname: string | null;
  before_score: number;
  after_score: number;
  delta: number;
  cause: string;
  applied_at: string;
};
export type Monitor = {
  waiting: number;
  due: number;
  overdue: number;
  on_time: number;
  judged: number;
  notified: number;
  changed_users: number;
  next_batch: string;
  changes: Change[];
  runs: { start_time: string; end_time: string | null; status: string }[];
  batches: {
    started_at: string;
    finished_at: string;
    verdicts_applied: number;
    scores_changed: number;
    mismatches: number;
    profiles_checked: number;
  }[];
  days: { date: string; mismatches: number | null; checked: number | null }[];
};
export const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-AU", {
    timeZone: "Australia/Melbourne",
    dateStyle: "medium",
    timeStyle: "short",
  });
export const panel = "space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm";
export const button =
  "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium disabled:opacity-50";

import { matchesTrustProject } from "./trust-project";
export const trustWritable = matchesTrustProject(
  process.env.NEXT_PUBLIC_TRUST_ENV,
  process.env.NEXT_PUBLIC_SUPABASE_URL,
);
