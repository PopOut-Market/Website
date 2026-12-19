import { chatPhotos } from "@/lib/supabase/trust-photos";
import { uuidPattern } from "@/lib/supabase/admin-housing";
import handbook from "@/lib/trust-handbook.json";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { matchesTrustProject } from "@/lib/supabase/trust-project";
import { requireAdmin } from "@/lib/supabase/admin-server-auth";

type Context = { params: Promise<{ operation: string }> };
const reads = {
  cases: ["admin_list_trust_cases", ["state", "category", "offset"]],
  detail: ["admin_get_trust_case", ["case"]],
  messages: ["admin_get_trust_case_messages", ["case", "thread", "offset"]],
  history: ["admin_get_trust_history", ["subject", "offset"]],
  user: ["admin_get_trust_user", ["subject"]],
  monitor: ["admin_get_trust_monitor", []],
} as const;
const writes = {
  payment: ["admin_onsite_case", ["case", "request", "action", "reason"]],
  rule: ["admin_rule_action", ["verdict", "action"]],
  judge: ["admin_judge_incident", ["case", "outcome", "version", "reason", "tag"]],
  decide: ["admin_decide_trust_case", ["case", "outcome", "version", "reason"]],
  void: ["admin_void_trust_verdict", ["verdict", "reason"]],
  account: ["admin_trust_account_action", ["subject", "action", "reason"]],
} as const;
const reply = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });

async function handle(req: Request, ctx: Context, write: boolean) {
  if (
    write &&
    !matchesTrustProject(
      process.env.NEXT_PUBLIC_TRUST_ENV,
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.EXPO_PUBLIC_SUPABASE_URL,
    )
  )
    return reply({ error: "Trust & Safety is view-only on this project." }, 403);
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const { operation } = await ctx.params;
  if (!write && operation === "handbook") return reply(handbook);
  const allowed: Record<string, readonly [string, readonly string[]]> = write ? writes : reads;
  if (!Object.hasOwn(allowed, operation)) return reply({ error: "Unknown operation" }, 404);
  const [name, keys] = allowed[operation];
  const input = write
    ? await req.json().catch(() => null)
    : Object.fromEntries(new URL(req.url).searchParams);
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    Object.keys(input).some((k) => !keys.includes(k))
  )
    return reply({ error: "Invalid request" }, 400);
  const args: Record<string, string | number> = { p_actor: gate.userId };
  for (const k of keys) {
    const v = input[k];
    if (k === "offset") {
      const n = Number(v ?? 0);
      if (!/^[0-9]+$/.test(v ?? "0") || n > 2147483647)
        return reply({ error: "Invalid page" }, 400);
      args.p_offset = n;
    } else if ((operation === "decide" || operation === "judge") && k === "reason") {
      if (["confirmed", "unconfirmed", "false"].includes(input.outcome)) {
        const reason = typeof v === "string" ? v.trim() : "";
        if (!reason || Array.from(reason).length > 1000)
          return reply({ error: "DECISION_REASON_REQUIRED" }, 400);
        args.p_reason = reason;
      }
    } else {
      if (
        typeof v !== "string" ||
        !v.trim() ||
        Array.from(k === "reason" ? v.trim() : v).length > 1000
      )
        return reply({ error: "Missing or invalid " + k }, 400);
      args["p_" + k] = k === "reason" ? v.trim() : v;
    }
  }
  if (
    (operation === "messages" && !uuidPattern.test(input.thread)) ||
    (operation === "rule" && !["warn", "ban", "severe"].includes(input.action)) ||
    (operation === "account" && !["ban", "unban"].includes(input.action)) ||
    (["judge", "decide"].includes(operation) &&
      !["confirmed", "unconfirmed", "false"].includes(input.outcome) &&
      !(operation === "decide" && ["dismiss", "account_action"].includes(input.outcome)))
  )
    return reply({ error: "Invalid action or conversation" }, 400);
  if (operation === "payment" && !["refund_review", "dispute_review"].includes(input.action))
    return reply({ error: "Invalid review action" }, 400);
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return reply({ error: "Admin database unavailable" }, 503);
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.rpc(name, args);
  if (error) {
    if (error.code === "42501") return reply({ error: "Admin access denied" }, 403);
    if (error.code === "P0002") return reply({ error: "Record unavailable" }, 404);
    if (error.message === "Case has already been judged")
      return reply({ error: "Case changed. Reload before deciding." }, 409);
    const known = [
      "Case changed. Reload before deciding.",
      "DECISION_REASON_REQUIRED",
      "PAYMENT_REVIEW_UNAVAILABLE",
      "Before 3.2.0 — not scored",
      "Invalid reason reduction",
      "Answer can still be withdrawn",
      "No Trust Meter reason",
      "Decide the bonded report first",
      "Invalid account action",
      "Cannot change your own account",
    ];
    return reply(
      {
        error:
          write && known.includes(error.message)
            ? error.message
            : "Unable to complete the request. Reload and check the current state.",
      },
      write ? 409 : 500,
    );
  }
  if (operation === "messages") {
    if (!Array.isArray(data)) return reply({ error: "Unable to load messages" }, 502);
    const rows = await chatPhotos(db, String(args.p_thread), data);
    return rows ? reply(rows) : reply({ error: "Could not load chat photos" }, 502);
  }
  if (operation === "detail" && data) {
    const stripeKey =
      process.env.STRIPE_SECRET_KEY ||
      process.env.STRIPE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
      process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
      "";
    const mode = /^(?:pk|sk|rk)_(test|live)_/.exec(stripeKey)?.[1] ?? null;
    const payments = await db.rpc("admin_onsite_case", {
      p_actor: gate.userId,
      p_case: args.p_case,
    });
    return reply({
      ...data,
      stripe_mode:
        mode && matchesTrustProject(mode === "test" ? "staging" : "production", url) ? mode : null,
      payments: payments.error || !Array.isArray(payments.data) ? null : payments.data,
    });
  }
  return reply(data);
}
export const GET = (req: Request, ctx: Context) => handle(req, ctx, false);
export const POST = (req: Request, ctx: Context) => handle(req, ctx, true);
