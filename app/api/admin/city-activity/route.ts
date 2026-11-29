import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import {
  cities,
  cityStates,
  type ActivityRow,
  type City,
  type Metric,
} from "@/lib/admin-city-activity";
import { fetchAllRows, type RangeableQuery } from "@/lib/supabase/admin-fetch-all";
import { requireAdmin } from "@/lib/supabase/admin-server-auth";

type Place = { suburb_id: number | string | null };
type Post = Place & { raw_title: string | null };
type Housing = Place & { kind: string };
type RecordDate = { id: string | number; created_at: string };
type Report = RecordDate & { reason: string };
type PostReport = Report & { post: Post | null; housing: Housing | null };
type UserReport = Report & {
  member: { nickname: string | null; verified_suburb_id: number | null } | null;
};
type CommunityReport = Report & {
  target_kind: string;
  snapshot_title: string | null;
  post: { anchor_suburb_id: number } | null;
  reply: { post: { anchor_suburb_id: number } | null } | null;
};
type Suburb = { id: number; name: string };
type FeedListing = Housing & { id: string; created_at: string };

async function all<T>(query: () => RangeableQuery): Promise<T[]> {
  const { data, error } = await fetchAllRows(query);
  if (error) throw new Error(error.message ?? "City data unavailable");
  return data as T[];
}

// Read through the app feed so visibility, restrictions and room availability
// follow the same rules, including partially taken Share listings.
async function recruiting(sb: SupabaseClient, state: string) {
  const listings: FeedListing[] = [];
  let cursor: FeedListing | undefined;
  for (;;) {
    const { data, error } = await sb.rpc("get_housing_feed", {
      p_state_code: state,
      p_before: cursor?.created_at ?? null,
      p_before_id: cursor?.id ?? null,
      p_continuation_state: cursor ? state : null,
    });
    if (error) throw error;
    const page = data as FeedListing[];
    if (!page.length) break;
    for (const { id, kind, created_at, suburb_id } of page)
      listings.push({ id, kind, created_at, suburb_id });
    const last = page[page.length - 1];
    if (!last.id || !last.created_at || last.id === cursor?.id)
      throw new Error("Invalid Housing feed cursor");
    cursor = last;
    if (page.length < 30) break;
  }
  return listings;
}

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (admin instanceof NextResponse) return admin;
  const sb = createClient(
    (process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)!,
    (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  try {
    const [areas, users, posts, housing, postReports, userReports, communityReports] =
      await Promise.all([
        Promise.all(
          cities.map(async (city) => ({
            city,
            suburbs: await all<Suburb>(() => ({
              async range(from, to) {
                const { data, error } = await sb
                  .rpc("get_city_suburbs", { p_city: city.toLowerCase() })
                  .select("id,name")
                  .order("id")
                  .range(from, to);
                if (!error && !Array.isArray(data)) throw new Error("Invalid city suburb response");
                return { data: Array.isArray(data) ? data : null, error };
              },
            })),
          })),
        ),
        all<RecordDate & { nickname: string | null; verified_suburb_id: number | null }>(() =>
          sb
            .from("profiles")
            .select("id,nickname,created_at,verified_suburb_id")
            .eq("is_deleted", false)
            .eq("is_banned", false)
            .is("deleted_at", null)
            .order("id"),
        ),
        all<Post & RecordDate>(() =>
          sb
            .from("posts")
            .select("id,raw_title,suburb_id,created_at")
            .eq("status", "available")
            .order("id"),
        ),
        Promise.all(cities.map((city) => recruiting(sb, cityStates[city]))),
        all<PostReport>(() =>
          sb
            .from("post_reports")
            .select(
              "id,created_at,reason,post:posts!post_id(raw_title,suburb_id),housing:housing_listings!housing_listing_id(kind:detail->>kind,suburb_id:detail->>suburb_id)",
            )
            .eq("status", "pending")
            .order("id"),
        ),
        all<UserReport>(() =>
          sb
            .from("user_reports")
            .select("id,created_at,reason,member:profiles!reported_id(nickname,verified_suburb_id)")
            .eq("status", "pending")
            .order("id"),
        ),
        all<CommunityReport>(() =>
          sb
            .from("community_content_reports")
            .select(
              "id,created_at,reason,target_kind,snapshot_title,post:community_posts!post_id(anchor_suburb_id),reply:community_post_replies!reply_id(post:community_posts!post_id(anchor_suburb_id))",
            )
            .eq("status", "pending")
            .order("id"),
        ),
      ]);
    const suburbs = new Map<string, { city: City; name: string }>();
    for (const { city, suburbs: places } of areas)
      for (const place of places) suburbs.set(String(place.id), { city, name: place.name });
    const rows: ActivityRow[] = [];
    function add(
      record: RecordDate,
      metric: Metric,
      suburbId: Place["suburb_id"] | undefined,
      label: string,
      reason?: string,
      source?: string,
    ) {
      const place = suburbs.get(String(suburbId));
      rows.push({
        id: source ? source + "-" + record.id : String(record.id),
        metric,
        city: place?.city ?? "Unassigned",
        suburb: place?.name ?? null,
        date: record.created_at,
        label,
        reason,
      });
    }
    for (const user of users)
      add(user, "users", user.verified_suburb_id, user.nickname || "Unnamed user");
    for (const post of posts)
      add(post, "secondhand", post.suburb_id, post.raw_title || "Post #" + post.id);
    for (const listing of housing.flat()) {
      if (listing.kind === "rooms" || listing.kind === "entire")
        add(
          listing,
          listing.kind === "rooms" ? "share" : "rent",
          listing.suburb_id,
          listing.kind === "rooms" ? "Share listing" : "Entire home",
        );
    }
    for (const r of postReports)
      add(
        r,
        "reports",
        r.post?.suburb_id ?? r.housing?.suburb_id,
        r.post?.raw_title ||
          (r.housing?.kind === "rooms"
            ? "Share listing"
            : r.housing?.kind === "entire"
              ? "Rent listing"
              : "Listing report"),
        r.reason,
        "post",
      );
    for (const r of userReports)
      add(
        r,
        "reports",
        r.member?.verified_suburb_id,
        "Member · " + (r.member?.nickname || "Unknown"),
        r.reason,
        "user",
      );
    for (const r of communityReports)
      add(
        r,
        "reports",
        r.post?.anchor_suburb_id ?? r.reply?.post?.anchor_suburb_id,
        "Community " + r.target_kind + (r.snapshot_title ? " · " + r.snapshot_title : ""),
        r.reason,
        "community",
      );
    rows.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
    return NextResponse.json({ rows }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error(
      "Admin city activity:",
      error instanceof Error ? error.message : (error as { message?: string })?.message,
    );
    return NextResponse.json({ error: "Could not load city activity." }, { status: 500 });
  }
}
