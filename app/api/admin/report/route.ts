import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { fetchAllRows } from "@/lib/supabase/admin-fetch-all";
import { requireAdmin } from "@/lib/supabase/admin-server-auth";

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

export async function GET(req: Request) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const supabaseUrl = env("EXPO_PUBLIC_SUPABASE_URL") || env("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = env("SUPABASE_SERVICE_ROLE_KEY") || env("SUPABASE_SECRET_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      {
        error:
          "Missing server key. Set SUPABASE_SERVICE_ROLE_KEY in .env to the legacy service_role JWT.",
      },
      { status: 500 },
    );
  }

  const url = new URL(req.url);
  const startDate = url.searchParams.get("start");
  const endDate = url.searchParams.get("end");

  const validDay = (value: string | null): value is string => {
    if (!value || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) || value.startsWith("0000"))
      return false;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  };
  if (
    !validDay(startDate) ||
    !validDay(endDate) ||
    startDate > endDate ||
    endDate === "9999-12-31"
  ) {
    return NextResponse.json({ error: "Invalid date range." }, { status: 400 });
  }
  const startISO = new Date(startDate).toISOString();
  // PostgreSQL stores microseconds. Include the entire final UTC day.
  const endISO = new Date(Date.parse(endDate) + 86400000).toISOString();

  const sb = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const [postsRes, interestsRes, txRes, profilesRes, allStatusRes] = await Promise.all([
      fetchAllRows(() =>
        sb
          .from("posts")
          .select("created_at")
          .gte("created_at", startISO)
          .lt("created_at", endISO)
          .order("id"),
      ),
      fetchAllRows(() =>
        sb
          .from("post_interests")
          .select("created_at")
          .gte("created_at", startISO)
          .lt("created_at", endISO)
          .order("post_id")
          .order("user_id"),
      ),
      // Completed sales, from the transaction record rather than from
      // `posts.status = "sold"` bucketed by `updated_at`. `updated_at` moves on
      // any later edit, so a sale drifted into whichever period the listing was
      // last touched in; `sold_at` is written once and never moves. It is also
      // the more complete record — 326 transactions against 305 posts still
      // carrying the "sold" status, because a relisted or restricted post loses
      // it. Every handover in this product is in person, so this is both the
      // deal count and the handover count; there is no second number.
      fetchAllRows(() =>
        sb
          .from("transactions")
          .select("sold_at")
          .gte("sold_at", startISO)
          .lt("sold_at", endISO)
          .order("id"),
      ),
      fetchAllRows(() =>
        sb
          .from("profiles")
          .select("created_at")
          .gte("created_at", startISO)
          .lt("created_at", endISO)
          .order("id"),
      ),
      fetchAllRows(() =>
        sb
          .from("posts")
          .select("status")
          .gte("created_at", startISO)
          .lt("created_at", endISO)
          .order("id"),
      ),
    ]);

    const msgRes = await fetchAllRows(() =>
      sb
        .from("messages")
        .select("created_at")
        .gte("created_at", startISO)
        .lt("created_at", endISO)
        .order("id"),
    );

    const firstErr =
      postsRes.error ??
      interestsRes.error ??
      txRes.error ??
      profilesRes.error ??
      allStatusRes.error ??
      msgRes.error;

    if (firstErr) {
      return NextResponse.json({ error: "Could not load report." }, { status: 500 });
    }

    return NextResponse.json({
      posts: postsRes.data ?? [],
      interests: interestsRes.data ?? [],
      transactions: txRes.data ?? [],
      profiles: profilesRes.data ?? [],
      allPostStatuses: allStatusRes.data ?? [],
      messages: msgRes.data ?? [],
    });
  } catch {
    return NextResponse.json({ error: "Could not load report." }, { status: 500 });
  }
}
