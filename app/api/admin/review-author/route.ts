import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin-server-auth";

const sources = {
  Secondhand: ["posts", "seller_id", "created_at"],
  Housing: ["housing_listings", "owner_id", "published_at"],
  Community: ["community_posts", "author_id", "published_at"],
} as const;

export async function GET(req: Request) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const query = new URL(req.url).searchParams;
  const domain = query.get("domain"),
    id = query.get("id");
  if (
    !domain ||
    !Object.hasOwn(sources, domain) ||
    !id ||
    !(domain === "Housing" ? /^[a-f0-9-]{36}$/i : /^\d{1,19}$/).test(id)
  )
    return NextResponse.json({ error: "Invalid listing" }, { status: 400 });
  const [table, owner, date] = sources[domain as keyof typeof sources];
  const db = createClient(
    (process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)!,
    (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)!,
    { auth: { persistSession: false } },
  );
  const row = await db
    .from(table)
    .select("owner:" + owner + ",posted:" + date)
    .eq("id", id)
    .maybeSingle<{ owner: string; posted: string }>();
  if (row.error || !row.data)
    return NextResponse.json({ error: "Listing unavailable" }, { status: row.error ? 502 : 404 });
  const person = await db.rpc("admin_get_trust_user", {
    p_actor: gate.userId,
    p_subject: row.data.owner,
  });
  if (person.error) return NextResponse.json({ error: "Trust Meter unavailable" }, { status: 502 });
  return NextResponse.json(
    {
      nickname: person.data?.nickname ?? null,
      score: person.data?.score ?? null,
      posted: row.data.posted,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
