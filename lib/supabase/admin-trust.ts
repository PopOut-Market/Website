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
export async function trustWrite(op: string, body: Record<string, string>) {
  const res = await adminApiFetch("/api/admin/trust/" + op, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result?.error || "Action failed.");
  return result;
}

export type CaseRow = {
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
export type Appointment = {
  id: string;
  proposed_at: string;
  proposer_id: string;
  recipient_id: string;
  accepted_at: string | null;
  declined_at: string | null;
  cancelled_at: string | null;
  cancelled_by: string | null;
  status: string;
  scheduled_at: string;
  arrivals: { user_id: string; checked_at: string; accuracy_m: number | null }[];
};
export type CaseDetail = CaseRow & {
  tag: string | null;
  version: string;
  subject: Party;
  reporter: Party;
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
