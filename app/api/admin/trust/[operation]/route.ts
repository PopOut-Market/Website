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
      if (!Number.isSafeInteger(n) || n < 0) return reply({ error: "Invalid page" }, 400);
      args.p_offset = n;
    } else if ((operation === "decide" || operation === "judge") && k === "reason") {
      if (["confirmed", "unconfirmed", "false"].includes(input.outcome)) {
        const reason = typeof v === "string" ? v.trim() : "";
        if (!reason || Array.from(reason).length > 1000)
          return reply({ error: "DECISION_REASON_REQUIRED" }, 400);
        args.p_reason = reason;
      }
    } else {
      if (typeof v !== "string" || !v.trim() || v.length > 1000)
        return reply({ error: "Missing or invalid " + k }, 400);
      args["p_" + k] = v;
    }
  }
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return reply({ error: "Admin database unavailable" }, 503);
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.rpc(name, args);
  if (error)
    return reply(
      { error: error.code === "42501" ? "Admin access denied" : error.message },
      error.code === "42501" ? 403 : write ? 409 : 500,
    );
  if (operation === "messages" && Array.isArray(data)) {
    const rows = data as { image_path?: string; [key: string]: unknown }[];
    const paths = rows.flatMap((r) => (r.image_path ? [r.image_path] : []));
    const signed = paths.length
      ? await db.storage.from("chat_images").createSignedUrls(paths, 60)
      : null;
    if (signed?.error || signed?.data?.some((item) => item.error || !item.signedUrl))
      return reply({ error: "Could not load chat photos" }, 502);
    const urls = new Map(signed?.data?.map((r) => [r.path, r.signedUrl]));
    return reply(
      rows.map(({ image_path, ...r }) => ({
        ...r,
        photo: image_path ? (urls.get(image_path) ?? null) : null,
      })),
    );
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
      stripe_mode: mode,
      payments: payments.error ? undefined : payments.data,
    });
  }
  return reply(data);
}
export const GET = (req: Request, ctx: Context) => handle(req, ctx, false);
export const POST = (req: Request, ctx: Context) => handle(req, ctx, true);
