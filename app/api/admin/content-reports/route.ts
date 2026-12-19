import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin-server-auth";

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}
async function handle(req: Request, write: boolean) {
  const identity = await requireAdmin(req);
  if (identity instanceof NextResponse) return identity;
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon =
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return reply({ error: "Admin database unavailable" }, 503);
  const db = createClient(url, anon, {
    auth: { persistSession: false },
    global: { headers: { Authorization: req.headers.get("Authorization")! } },
  });
  if (write) {
    const b = await req.json().catch(() => null);
    if (
      !b ||
      typeof b.id !== "string" ||
      !["Secondhand", "Housing", "Community"].includes(b.domain) ||
      !["restrict", "dismiss", "reinstate"].includes(b.action)
    )
      return reply({ error: "Invalid decision" }, 400);
    if (b.action === "reinstate" && (b.domain !== "Community" || !/^\d+$/.test(b.id)))
      return reply({ error: "Invalid comment" }, 400);
    const r =
      b.action === "reinstate"
        ? await db.rpc("admin_reinstate_comment", { p_id: b.id })
        : await db.rpc("admin_decide_content_report", {
            p_domain: b.domain,
            p_id: b.id,
            p_action: b.action,
            p_reason: b.reason || null,
            p_version: b.version || null,
          });
    return r.error
      ? reply(
          { error: "Could not apply this decision. Refresh and check the report." },
          r.error.code === "42501" ? 403 : 409,
        )
      : reply({ changed: r.data });
  }
  const offset = Number(new URL(req.url).searchParams.get("offset") || 0);
  if (!Number.isSafeInteger(offset) || offset < 0) return reply({ error: "Invalid page" }, 400);
  const r = await db.rpc("admin_content_reports", { p_offset: offset });
  if (r.error)
    return reply({ error: "Could not load reports." }, r.error.code === "42501" ? 403 : 500);
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!serviceKey) return reply({ error: "Evidence storage unavailable" }, 503);
  const storage = createClient(url, serviceKey, { auth: { persistSession: false } }).storage;
  const rows = r.data as { id: string; snapshot_photos: string[] | null; [key: string]: unknown }[];
  const paths = rows.flatMap((row) =>
    (row.snapshot_photos ?? []).filter((p) => p.startsWith(row.id + "/")),
  );
  const signed = paths.length
    ? await storage.from("community_moderation_evidence").createSignedUrls(paths, 120)
    : null;
  if (signed?.error || signed?.data?.some((item) => item.error || !item.signedUrl))
    return reply({ error: "Unable to load evidence photos" }, 502);
  const urls = new Map(signed?.data?.map((item) => [item.path, item.signedUrl]));
  return reply(
    rows.map(({ snapshot_photos, ...row }) => ({
      ...row,
      photos: (snapshot_photos ?? []).map((p) =>
        p.startsWith(row.id + "/")
          ? urls.get(p)
          : storage.from("community_post_images").getPublicUrl(p).data.publicUrl,
      ),
    })),
  );
}
export const GET = (req: Request) => handle(req, false);
export const POST = (req: Request) => handle(req, true);
