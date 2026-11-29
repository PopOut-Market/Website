import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/admin-server-auth";

export async function GET(request: Request) {
  const gate = await requireAdmin(request);
  if (gate instanceof NextResponse) return gate;
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key)
    return NextResponse.json({ error: "Admin database is not configured." }, { status: 500 });
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.rpc("admin_account_inbox");
  if (error)
    return NextResponse.json({ error: "Could not load received message counts." }, { status: 500 });
  return NextResponse.json(
    { accounts: data },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
